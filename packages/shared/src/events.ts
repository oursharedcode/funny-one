// SPDX-License-Identifier: AGPL-3.0-only

// Socket contract, adapted from SRC/shared/events.ts per design §5. Everything
// not called out as a delta below is carried from SRC unchanged, including the
// event names — the client screens are copied wholesale in Phase 3 and must
// keep working against this shape.
//
// Deltas from SRC, all of them consequences of the two defining changes
// (players pick from pools instead of typing; pictures travel as URLs):
//
//   1. `RoundSubmitPayload.answer` → `optionId` (FM-ANS-2, DD-1). The wire
//      carries a pool id the server validates; there is no free text anywhere
//      in the protocol.
//   2. `Story.answers` holds option **ids**; `Story.pictureUrl` → `picture:
//      PictureRef`.
//   3. `PictureRef` replaces every base64 `pictureUrl` (FM-IMG-3, DD-5).
//   4. New error code `INVALID_OPTION`.
//   5. `WobbleEngine` and every `wobbleEngine` field are gone (ARC-3, DD-9) —
//      the CSS recorder is the only engine, so the field would be a lie.
//      `GameStartPayload` held nothing else and is dropped with it; `game:start`
//      now takes no payload.
//
//   6. Packs in rooms (Step 117, B-29, DD-16): `Room.pack` and
//      `room:setPack`, the host's Christmas switch; each story's `content`
//      on `round:start`, `reveal:start` and every gallery entry; a golden
//      story's `ending` picture beside its scene.
//
//   7. The paid code (Step 122, B-29): `RoomCreatePayload.code` and the ack's
//      `codeError`, `room:unlock` for any player, `RoomPack.paid`, the
//      server-only `Room.packCode` and `Room.paidGame`, `story:exported` for a
//      paid game's receipt record, and five error codes for a refused code.
//
// Deliberately NOT here: `entitlementToken` on `room:create` and `Room.premium`.
// The Polar premium design (design §10) they belonged to was superseded by
// D-6's support rails (`SupportConfig` below) before either shipped.

import type { Language } from './languages.js';
import type { PackId, PayRail, ProPackId, SeasonalPackId, StoryContent } from './packs/schema.js';
import type { OptionId } from './pools/schema.js';

// ============================================================================
// Core data model (spec §4)
// ============================================================================

export type RoomPhase = 'lobby' | 'playing' | 'reveal' | 'ended';

export interface Player {
  // socket.id — rotates on each connection; no stable identity across reconnects.
  id: string;
  nickname: string;
  // True when this slot's real player disconnected mid-game, and for a seat
  // bot (Step 130, seatBots.ts), whose id is `bot:<n>`.
  isBot: boolean;
}

/**
 * A generated picture, by reference (FM-IMG-3, DD-5).
 *
 * Replaces SRC's base64 data URL on every payload that carried one. The socket
 * never moves image bytes: `url` points at the Worker's `/i/<sha256>.png`
 * route, which serves from R2 with immutable cache headers and permissive CORS
 * (design §7.2). `width`/`height` are the fixed generation dimensions, sent so
 * the client can reserve layout space and avoid a reflow when the image lands.
 */
export interface PictureRef {
  url: string;
  width: number;
  height: number;
}

export interface Story {
  /**
   * Length 7; index = question number (0–6); null = not answered yet.
   *
   * These are **option ids** (`who.grumpy-pirate`), not display text — the
   * language-neutral wire format from DD-1, which is what lets a room's content
   * language differ from any player's UI language. Ids resolve to text only at
   * reveal, against the room language — and, since B-15, on each client in a
   * language of its own (`RevealStartPayload.optionIds`). Note that
   * `RevealStartPayload.answers` and `GalleryEntry.answers` use the same field
   * name for the *resolved texts*; see the warning on those types.
   */
  answers: (OptionId | null)[];
  // Set once, never overwritten.
  picture: PictureRef | null;
}

/**
 * A story as a room keeps it (Step 117): `Story` plus where its options come
 * from and its ending's own picture. Funny One's stories stay plain `Story`.
 */
export interface RoomStory extends Story {
  // Set at game start (DD-16, FM-PACK-4): base without a pack; with one, the
  // slice, or the whole pack for the golden story.
  content: StoryContent;
  // A golden story's aftermath (FM-PACK-3): the place and the ending, drawn
  // once the scene is. Null for every other story, whose ending is a text
  // card, and for a golden one whose ending picture could not be had (the
  // client falls back to the card). Set once, never overwritten.
  ending: PictureRef | null;
}

/**
 * A room's pack (Step 117, owner decisions 3A and 4A): offered when the room
 * is created, by its language and the date (`packForRoom`); on until the
 * host switches it off in the lobby. A room with no offer has `pack: null`.
 *
 * `paid` (Step 122): a code opened the whole pack — at the room's creation or
 * by any player's `room:unlock` — so every game from the next one is all the
 * pack's while the switch is on. The code itself never leaves the server.
 */
export interface RoomPack {
  id: PackId;
  on: boolean;
  paid: boolean;
}

/**
 * A paid game's counts for its receipt-log record (Step 122, B-29's receipt
 * log): the players it began with, the picks they made (not the fills), and
 * the downloads and shares their clients report through `story:exported`.
 */
export interface PaidGameCounts {
  startedAt: number;
  players: number;
  picks: number;
  downloads: number;
  shares: number;
}

// Opaque server-side timer handle. Treat as unknown on the client;
// cast to NodeJS.Timeout on the server where @types/node is available.
export type ServerTimerHandle = unknown;

export interface Room {
  // 6-char nanoid from the unambiguous alphabet, uppercase. See spec §17.
  code: string;
  // socket.id of current host.
  hostId: string;
  // Content language: questions, pool texts and prose. Independent of the
  // language any individual player reads the UI in.
  language: Language;
  // Multi-language room (B-15): every client plays and reads in its own
  // player's language instead of `language`. Server-side nothing else changes —
  // the wire already carries option ids (DD-1), so each client renders them in
  // its own language from the same shared build; the server still renders
  // `round:start.question` and the reveal/gallery texts in `language`.
  multiLanguage: boolean;
  // The Christmas switch (Step 117): null when the room was offered no pack.
  // Kept across "one more game", which restarts without a lobby.
  pack: RoomPack | null;
  // Server only, never sent (Step 122): the code that made `pack.paid`, for
  // its receipt records and the check at every game's start; null otherwise.
  packCode: string | null;
  // Server only (Step 122): the counts of a game being played paid, null in
  // any other game. Written to the receipt log when the game is left.
  paidGame: PaidGameCounts | null;
  // Locked at game:start; order drives rotation.
  players: Player[];
  phase: RoomPhase;
  // 0–6 = writing rounds; 7 = reveal.
  currentRound: number;
  // stories[i] belongs to players[i] at round 0.
  stories: RoomStory[];
  // socket.ids that have submitted this round.
  submittedThisRound: Set<string>;
  // Epoch ms.
  roundDeadline: number | null;
  roundTimer: ServerTimerHandle | null;
  // socket.ids of non-bot players who toggled "ready" on the end screen
  // (spec §5 game:ready / game:restartReady). Cleared on restart.
  readyForRestart: Set<string>;
  // True once the host has shared the room gallery (spec §24). While set, a
  // late-arriving picture re-broadcasts gallery:ready so the gallery self-heals.
  galleryShared: boolean;
  // Server only (B-27, owner decision D8 C): when this game's reveal opened,
  // epoch ms; null before it. A drain waits for the room 10 minutes from it.
  revealedAt: number | null;
  // Server only (B-43): the players who dropped out of the game under way,
  // sent to the host as `room:dropped`. Empty in the lobby.
  dropped: DroppedPlayer[];
}

// ============================================================================
// Error codes (spec §5)
// ============================================================================

export type ErrorCode =
  | 'ROOM_NOT_FOUND'
  | 'ROOM_LOCKED'
  | 'ROOM_FULL'
  | 'NOT_HOST'
  | 'NOT_ENOUGH_PLAYERS'
  | 'INVALID_NICKNAME'
  | 'RATE_LIMITED'
  | 'SERVER_BUSY'
  // NEW (FM-ANS-2) — submitted id is not in this round's pool. An honest client
  // cannot produce it: the options come from the same shared package the server
  // validates against. A dishonest one gets no submitted mark and is
  // timer-autofilled like anyone who never answered.
  | 'INVALID_OPTION'
  // NEW (Step 122) — a paid code refused: not a code at all or a forged one;
  // one the owner blocked; one past its pack's last day; one whose PayID
  // payment has not been confirmed (or whose 48 hours ran out); and a room that
  // has no pack for a code to open (its language, or `PACK_ROOMS=off`).
  | 'CODE_INVALID'
  | 'CODE_BLOCKED'
  | 'CODE_ENDED'
  | 'CODE_PENDING'
  | 'PACK_UNAVAILABLE'
  // NEW (B-27, owner decisions D5 and D9) — the server is draining before a
  // deploy: no new room, and no game's start, until it is back.
  | 'SERVER_UPDATING';

export interface ErrorPayload {
  code: ErrorCode;
  message: string;
}

// ============================================================================
// Client → Server event payloads (spec §5)
// ============================================================================

export interface RoomCreatePayload {
  nickname: string;
  language: Language;
  // B-15. Absent (an older client) means false.
  multiLanguage?: boolean;
  // Step 122: the paid code the website remembers or its link carries. Never
  // sent by the Android app. A refused code still creates the room, unpaid.
  code?: string;
  // B-33: the professional pack a `?pack=` link asked for. The server plays it
  // only in a language the pack has (English); otherwise the room is ordinary.
  pack?: ProPackId;
}

export interface RoomCreateAck {
  roomCode: string;
  socketId: string;
  // Step 133: the room's pack, as the `lobby:update` that follows says it, so
  // the host's first lobby already knows it (Home's snow carries on into it).
  pack: RoomPack | null;
  // Step 122: why `code` did not make the room paid; absent when no code was
  // sent or it did.
  codeError?: ErrorPayload;
}

export interface RoomJoinPayload {
  roomCode: string;
  nickname: string;
}

// Discriminated union: error branch when join fails, success branch otherwise.
export type RoomJoinAck =
  | { error: ErrorPayload }
  | {
      socketId: string;
      players: Player[];
      language: Language;
      hostId: string;
      // B-15: the joiner keeps its own language instead of taking `language`.
      multiLanguage: boolean;
      // B-35: the room's pack, as the create ack says it (Step 133), so the
      // joiner's first lobby already wears the look its join screen wore.
      pack: RoomPack | null;
    };

// Host only, lobby only (Step 117): the Christmas switch. Ignored in a room
// offered no pack.
export interface RoomSetPackPayload {
  on: boolean;
}

// Any player, any phase but 'ended' (Step 122, B-29 #4 "unlock the room
// you're in"): a code opens the room's pack from its next game — the first,
// in the lobby — and the switch goes on. "One more game" keeps it.
export interface RoomUnlockPayload {
  code: string;
}

export type RoomUnlockAck = { ok: true } | { error: ErrorPayload };

// Step 122: a player saved or shared a paid story — counted in the game's
// receipt record, nothing else. Sent for paid stories only.
export interface StoryExportedPayload {
  kind: 'download' | 'share';
}

export interface RoundSubmitPayload {
  /**
   * The picked option's id, which must belong to the current round's slot pool
   * (FM-ANS-2). Unlike SRC's `answer`, an empty value is not meaningful: a
   * player who picks nothing simply never submits and is auto-filled when the
   * timer expires (FM-BOT-2), so there is no empty-string branch to handle.
   */
  optionId: OptionId;
}

export interface GameReadyPayload {
  ready: boolean;
}

// ============================================================================
// Server → Client event payloads (spec §5)
// ============================================================================

export interface LobbyUpdatePayload {
  players: Player[];
  hostId: string;
  // Step 117: the room's Christmas switch, for the lobby's line and the
  // host's toggle. Null in a room offered no pack.
  pack: RoomPack | null;
}

// The `support` object of the GET /config response (T-9.3, FM-TIER-3, design
// §10.2). Read once at server boot from the DEPLOYER_* env vars; each field is
// null when its var is unset. Fetched over REST, not a socket event, so it can
// be shown on Home before any room exists.
export interface SupportConfig {
  payId: string | null;
  payIdName: string | null;
  sponsorsUrl: string | null;
  lightningAddress: string | null;
  // Step 75 (B-17): two card-based gift pages, shown as brand buttons under
  // Lightning — see the D-6(a) amendment in steering/requirements.md.
  kofiUrl: string | null;
  bmcUrl: string | null;
  // Step 153 (B-42): a PayPal payment link with a fixed price, shown as a
  // brand button after Ko-fi — see the D-6(a) amendment of 2026-12-15.
  paypalUrl: string | null;
  donateUrl: string | null;
}

/**
 * The `pay` object of the GET /config response (Step 123, B-29): the pack on
 * sale and the rail this visitor is offered first — PayID where the server
 * places their address in Australia, Sponsors anywhere else or when it cannot
 * tell (owner decision D2 A; the pay page lets the buyer switch). Null when
 * nothing is on sale: no usable secret to sign a code with, the packs
 * switched off, or the pack's free part over. A per-visitor answer, so the
 * route is never cached.
 */
export interface PayConfig {
  pack: SeasonalPackId;
  rail: PayRail;
}

/** The GET /config response. */
export interface ClientConfig {
  support: SupportConfig;
  pay: PayConfig | null;
  /**
   * B-29 #13 (Step 155): the days, `YYYY-MM-DD`, a room with the Christmas
   * pack switched on plays the whole of it free (`isFreeDay`) — the pack's
   * `freeDays` or the server's `PACK_FREE_DAYS`; empty under `PACK_ROOMS=off`
   * and once the free part is over. The client shows the day's line and no pay
   * card; the server, whose clock decides, plays the game. Absent from a
   * server older than Step 155.
   */
  freeDays?: readonly string[];
}

/**
 * Why a pay request or claim was refused (Steps 124 and 125): nothing on sale
 * by that rail right now (no secret, the packs off, the free part over, the
 * rail not configured), too many codes from one address, a GitHub user name
 * that cannot be one (Sponsors), or the code's own verdict.
 */
export type PayError =
  | 'NOT_ON_SALE'
  | 'RATE_LIMITED'
  | 'LOGIN_INVALID'
  | 'CODE_INVALID'
  | 'CODE_BLOCKED'
  | 'CODE_ENDED'
  | 'CODE_PENDING';

/** POST /pay/payid (Step 124): the buyer pressed "Pay by PayID". */
export interface PayIdRequest {
  pack: SeasonalPackId;
  /** The refund policy the buyer read: REFUND_POLICY_VERSION. */
  policy: string;
  /**
   * Step 134: the pack is bought for a friend — a code of its own, which the
   * buyer's phone does not keep. The receipt log says so.
   */
  gift?: true;
}

/**
 * Its answer: the transfer to make. The code is issued pending and is the
 * transfer's reference; it works once the buyer claims it ("I've paid") or
 * the owner matches the payment.
 */
export type PayIdAnswer =
  | { ok: true; code: string; payId: string; payIdName: string; amount: string }
  | { ok: false; error: PayError };

/** POST /pay/claim (Step 124): the buyer's "I've paid" on a PayID code. */
export interface PayClaimRequest {
  code: string;
}

/** Its answer: ok when the code works now, by this claim or by the owner's match. */
export type PayClaimAnswer = { ok: true } | { ok: false; error: PayError };

/**
 * POST /pay/sponsors (Step 125): the buyer pressed "Pay on GitHub", having
 * typed the GitHub user name they will pay with (owner decision D1 A,
 * 2026-11-25) — how GitHub's webhook finds the code.
 */
export interface PaySponsorsRequest {
  pack: SeasonalPackId;
  /** The refund policy the buyer read: REFUND_POLICY_VERSION. */
  policy: string;
  login: string;
}

/**
 * Its answer: the code, issued pending, and the checkout to open — the pack's
 * one-time tier, with the code in the link's metadata. The code works once
 * GitHub reports the sponsorship paid (D2 A), or the owner presses Received.
 */
export type PaySponsorsAnswer =
  | { ok: true; code: string; url: string; amount: string; login: string }
  | { ok: false; error: PayError };

/** POST /pay/status (Step 125): does a waiting code work yet? Changes nothing. */
export interface PayStatusRequest {
  code: string;
}

/** Its answer: ok once the code works; CODE_PENDING while it waits. */
export type PayStatusAnswer = PayClaimAnswer;

export interface RoundStartPayload {
  roundNumber: number;
  // Question text in the room's language.
  question: string;
  // Epoch ms; client computes remaining time from its own Date.now().
  deadline: number;
  // Step 117: the content of the story *this* player writes in this round,
  // which decides the options it is offered (`optionsFor`). So `round:start`
  // goes to each player on its own rather than to the room.
  content: StoryContent;
}

// Unchanged from SRC, and deliberately so (DD-2): the options themselves are
// NOT on this payload — only the story's content (Step 117), from which the
// client picks the pools. The client bundles the same @funny/shared build as the
// server and renders the combobox for (roundNumber, room.language) locally, so
// the protocol does not grow with pool size and the two sides cannot disagree
// about pool content — they ship as one unit. The same holds for the question
// in a multi-language room (B-15): each client shows `QUESTIONS[its own
// language][roundNumber]` and ignores `question`.

export interface RoundWaitingPayload {
  submitted: number;
  total: number;
}

export interface RevealStartPayload {
  /**
   * This player's 7 answers as **resolved display texts** in the room language
   * — not the option ids stored on `Story.answers`. Same field name as SRC on
   * purpose: the copied client screens highlight these phrases inside `prose`
   * (client/src/prose.ts), so they must be the literal strings the prose was
   * rendered from.
   */
  answers: string[];
  // Rendered story in the room's language.
  prose: string;
  /**
   * The same 7 answers as **option ids** (`Story.answers`), so the client can
   * re-render the story in any language from the shared build (B-15): the
   * player's own language in a multi-language room, or whichever the
   * on-page language switch picks.
   */
  optionIds: (OptionId | null)[];
  // Step 117: where the story's options came from; `full` is a golden story,
  // whose ending arrives as a picture with `reveal:pictureReady`.
  content: StoryContent;
}

export interface RevealPictureReadyPayload {
  picture: PictureRef;
  // The exact prompt sent to the image Worker — displayed under the
  // picture for debugging which slots the model honored.
  imagePrompt: string;
  // A golden story's ending picture (Step 117), null for every other story
  // and when the ending could not be had (the client shows the text card).
  ending: PictureRef | null;
}

// Discriminator for the reveal:pictureError UX (item 4 of
// BUGS_AND_IMPROVEMENTS_02.md). `CAP_REACHED` lets the client switch to
// the i18n-friendly "oven is full, new cartoons in ~N hours" caption and
// compute the hours-until-reset locally. `GENERIC` (the default when the
// field is absent) keeps the legacy "Generation failed" UX. The wire
// `message` field stays as an English fallback so older clients that
// don't know about `code` still show something sensible.
export type RevealPictureErrorCode = 'CAP_REACHED' | 'GENERIC';

export interface RevealPictureErrorPayload {
  message: string;
  code?: RevealPictureErrorCode;
}

export interface GameRestartReadyPayload {
  readyIds: string[];
}

// Sent to the host when a player is lost — i.e. botified after the §7 grace
// window elapsed with no return (spec §12 host notice).
export interface PlayerLostPayload {
  nickname: string;
}

/**
 * B-43 (Step 156): a player who dropped out of the game under way, as the
 * host's list names them. 'away' while the seat waits for the lost
 * connection (65 s); 'bot' once a bot plays the seat, because the wait ran
 * out or the player left. Someone who comes back inside the wait leaves the
 * list, and a new game drops the bots' lines.
 */
export interface DroppedPlayer {
  id: string;
  nickname: string;
  state: 'away' | 'bot';
}

// Sent to the host with the whole list each time it changes (B-43).
export interface RoomDroppedPayload {
  players: DroppedPlayer[];
}

// Server stats fetched by the Home screen via stats:get (spec §13, §15, §26).
export interface StatsPayload {
  // Number of rooms currently open on this server.
  openRooms: number;
  // AI pictures generated since 00:00 UTC, process-global counter (§11, §17).
  // Counts real generations only: an R2 cache hit costs no slot (FM-TIER-1, DD-6).
  imagesGeneratedToday: number;
  // Daily image cap (`MAX_IMAGES_PER_DAY`); the host can derive "remaining"
  // as imagesLimit - imagesGeneratedToday.
  imagesLimit: number;
  // True when the server can still make a new picture (the Worker's generation
  // switch, T-9.2a). False for a library-only deployment (D-7), where every
  // picture is pre-generated and the cap limits nothing — the Home screen
  // leaves its cap caption out then (B-13).
  liveGeneration: boolean;
}

// One story + its generated picture, for the shared room gallery (spec §24).
export interface GalleryEntry {
  nickname: string;
  isBot: boolean;
  // Step 130: a seat bot's number, which each client names in its own
  // language ("Bot 2"); absent for a person and a person's bot.
  seat?: number;
  // This story's 7 answers as resolved display texts, for inline phrase
  // highlighting — same contract as RevealStartPayload.answers above.
  answers: string[];
  // Rendered story in the room's language.
  prose: string;
  // The answers as option ids, for re-rendering in another language — same
  // contract as RevealStartPayload.optionIds above (B-15).
  optionIds: (OptionId | null)[];
  // null when no picture exists — a bot slot, or a human whose generation was
  // skipped or failed.
  picture: PictureRef | null;
  // Step 117 — same contract as RevealStartPayload.content and
  // RevealPictureReadyPayload.ending above.
  content: StoryContent;
  ending: PictureRef | null;
}

export interface GalleryReadyPayload {
  // One entry per player slot, in players[] order — except that the golden
  // story comes last (owner decision 1C: "revealed last"; one golden story
  // since 2026-11-25).
  entries: GalleryEntry[];
}

// ============================================================================
// Socket event name maps (for typed socket.io on both sides)
// ============================================================================

export interface ClientToServerEvents {
  'room:create': (payload: RoomCreatePayload, ack: (response: RoomCreateAck) => void) => void;
  'room:join': (payload: RoomJoinPayload, ack: (response: RoomJoinAck) => void) => void;
  'room:leave': () => void;
  // Host only, lobby only (Step 117); answered with `lobby:update`.
  'room:setPack': (payload: RoomSetPackPayload) => void;
  'room:unlock': (payload: RoomUnlockPayload, ack: (response: RoomUnlockAck) => void) => void;
  'story:exported': (payload: StoryExportedPayload) => void;
  // Payload-free since the wobbleEngine choice was removed (DD-9).
  'game:start': () => void;
  'round:submit': (payload: RoundSubmitPayload) => void;
  'reveal:requestPicture': () => void;
  'reveal:retryPicture': () => void;
  'game:ready': (payload: GameReadyPayload) => void;
  'game:restart': () => void;
  'game:end': () => void;
  // Host only; broadcasts the room gallery to every player (spec §24).
  'gallery:share': () => void;
  // One-shot fetch of server stats for the Home screen (spec §13).
  'stats:get': (ack: (response: StatsPayload) => void) => void;
}

export interface ServerToClientEvents {
  'lobby:update': (payload: LobbyUpdatePayload) => void;
  'round:start': (payload: RoundStartPayload) => void;
  'round:waiting': (payload: RoundWaitingPayload) => void;
  'reveal:start': (payload: RevealStartPayload) => void;
  'reveal:pictureReady': (payload: RevealPictureReadyPayload) => void;
  'reveal:pictureError': (payload: RevealPictureErrorPayload) => void;
  'game:restartReady': (payload: GameRestartReadyPayload) => void;
  'game:over': () => void;
  // Host-only: a player was lost (botified after the grace window — spec §12).
  'player:lost': (payload: PlayerLostPayload) => void;
  // Host-only (B-43): the players who dropped out of the game under way.
  'room:dropped': (payload: RoomDroppedPayload) => void;
  // The shared room gallery — sent to every player after the host shares, and
  // re-sent when a late picture arrives (spec §24).
  'gallery:ready': (payload: GalleryReadyPayload) => void;
  // Live broadcast of the server-stats payload (spec §26). Fired whenever
  // openRooms or imagesGeneratedToday changes — pairs with the one-shot
  // stats:get fetch so the host's Home-screen counter ticks visibly
  // rather than only updating on remount (item 22 of
  // BUGS_AND_IMPROVEMENTS_01.md). Broadcast to every connected socket;
  // non-Home-screen clients simply ignore it.
  'stats:update': (payload: StatsPayload) => void;
  // Step 132: sent to every connected page once a minute, and handled by
  // none. Receiving it keeps a quiet page's last message recent enough for
  // Socket.IO to recover the page after a long lobby absence (the server's
  // RECOVERY_MARK_MS).
  'recovery:mark': () => void;
  // B-27 (b): sent to every connected page as the server shuts down for a
  // deploy, just before the connections close. Every room on it ends.
  'server:restarting': () => void;
  error: (payload: ErrorPayload) => void;
}
