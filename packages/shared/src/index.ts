// Public surface of @funny/shared (FM-ARC-2). Both apps and every future family
// product consume this package; it is built before every dev/build/test/typecheck
// run via the root `pre*` scripts.
//
// Phase 1 is complete: languages, rotation, the answer pools with en + ru texts,
// and the socket contract all land here.
//
// NodeNext resolution: relative re-exports need the .js extension.

// T-1.1 — 15-language registry (D-2)
export { LANGUAGES, isLanguage } from './languages.js';
export type { Language, LanguageOption } from './languages.js';

// T-FO-5.1a — the interface's start language from the device's, moved here
// from Funny One in Step 88 when Funny Multi took it up.
export { matchLanguageTag, pickInitialLanguage } from './uiLanguage.js';

// T-1.2 — story rotation (FM-CORE-6)
export { storyIndex } from './rotation.js';

export { normalizeBasePath } from './basePath.js';

// Step 120 (B-29, D3 A) — the nickname bounds, one place for server and client.
export { NICKNAME_MAX, NICKNAME_MIN } from './nickname.js';
// Step 130 (B-29 #1) — seat bots: fewer than 3 humans still start a game.
export { MIN_SEATS, seatBotId, seatBotNumber, seatBotsNeeded } from './seatBots.js';
// Step 125 (B-29, D1 A) — the GitHub user name a Sponsors buyer pays with.
export { GITHUB_LOGIN_MAX, parseGitHubLogin } from './githubLogin.js';

// T-1.3 — answer-pool schema (FM-POOL-1/3/4)
export {
  AUTHORED_LANGUAGES,
  getSlotConfig,
  isSlotIndex,
  isVisualSlot,
  OPTION_TEXT_MAX_LENGTH,
  PROMPT_FRAGMENT_MAX_LENGTH,
  PROSE_SLOTS,
  SLOT_COUNT,
  SLOTS,
  VISUAL_SLOTS,
} from './pools/schema.js';
export type {
  AnswerOption,
  AuthoredLanguage,
  OptionId,
  Pools,
  PoolTextMap,
  SlotConfig,
  SlotIndex,
  SlotKind,
} from './pools/schema.js';
export { ALL_OPTION_IDS, POOLS } from './pools/options.js';
export { POOL_TEXTS } from './pools/text/index.js';

// Step 103 (B-29) — packs: a second set of the seven pools a story can be
// played from, the first the Christmas 2026 edition (DD-16).
// Step 117 brings them into rooms: which room is offered one and until when
// (FM-PACK-5/6), its golden stories, and the display texts with the English
// fallback (owner decision 4A). B-33 adds the professional packs, free and
// brought into a room by a link only.
export {
  AFTERMATH_SLOTS,
  GOLDEN_STORIES,
  PACK_IDS,
  PACK_OPTIONS_PER_SLOT,
  PAY_RAILS,
  PRO_PACK_IDS,
  SEASONAL_PACK_IDS,
  isProPackId,
  isSeasonalPackId,
} from './packs/schema.js';
export type {
  PackConfig,
  PackConfigOf,
  PackId,
  ProPackConfig,
  ProPackId,
  SeasonalPackConfig,
  SeasonalPackId,
  PackOption,
  PackPools,
  PayRail,
  StoryContent,
} from './packs/schema.js';
export {
  BASE_CONTENT,
  CHR26_LANGUAGES,
  PACKS,
  PACK_TEXTS,
  REFUND_POLICY_VERSION,
  cutoffOf,
  drawsEnding,
  freeDayContents,
  freeGameContents,
  isFreeDay,
  isGolden,
  isPackFree,
  isPackPaid,
  isSeasonalContent,
  optionTexts,
  optionsFor,
  packForRoom,
  packHasLanguage,
  paidGameContents,
  parseFreeDays,
  proGameContents,
  proPackRoom,
} from './packs/index.js';
export type { PackTexts } from './packs/index.js';
export { PACK_INVITES, inviteText } from './packs/invite.js';
export type { PackInvite } from './packs/invite.js';
// Step 122 — the paid code's shape and its forgiving reading, shared so the
// client and the server read a typed or linked code the same way.
export {
  CODE_ALPHABET,
  CODE_BODY_LENGTH,
  CODE_PREFIXES,
  formatCode,
  parseCode,
} from './packs/code.js';
export type { PackCode } from './packs/code.js';

// T-FO-2.1 — prose rendering (FO-ARC-2), promoted from
// `apps/funny-multi-server/src/i18n/` and `.../grammar.ts` so both products
// can render and polish story prose.
export { QUESTIONS, PROSE_TEMPLATES, renderProse, requireAuthoredLanguage } from './i18n/index.js';
export { polishProse, polishRussianProse } from './i18n/grammar.js';

// Step 73 — the line-wrapper of every exported story picture, promoted from
// three space-only copies so Chinese, Cantonese and Japanese stills wrap.
export { wrapText } from './wrapText.js';
export type { TextMeasurer } from './wrapText.js';

// T-4.1 / D-10 — the image-prompt builder, promoted from
// `apps/funny-multi-server/src/prompt.ts` so Funny One can address the same
// picture library by the same cache keys. The aftermath builder is Step 103's
// (B-29, DD-16).
export {
  AFTERMATH_SKELETON,
  AFTERMATH_STYLE_SUFFIX,
  MAX_PROMPT_LENGTH,
  SKELETON,
  STYLE_SUFFIX,
  buildAftermathPrompt,
  buildPrompt,
} from './prompt.js';

// T-1.6 — socket contract (design §5). Types only: the protocol carries no
// runtime values, so this whole module erases at build time.
export type {
  ClientConfig,
  ClientToServerEvents,
  DroppedPlayer,
  ErrorCode,
  ErrorPayload,
  GalleryEntry,
  GalleryReadyPayload,
  GameReadyPayload,
  GameRestartReadyPayload,
  LobbyUpdatePayload,
  PaidGameCounts,
  PayClaimAnswer,
  PayClaimRequest,
  PayConfig,
  PayError,
  PayIdAnswer,
  PayIdRequest,
  PaySponsorsAnswer,
  PaySponsorsRequest,
  PayStatusAnswer,
  PayStatusRequest,
  PictureRef,
  Player,
  PlayerLostPayload,
  RevealPictureErrorCode,
  RevealPictureErrorPayload,
  RevealPictureReadyPayload,
  RevealStartPayload,
  Room,
  RoomPack,
  RoomSetPackPayload,
  RoomStory,
  RoomCreateAck,
  RoomCreatePayload,
  RoomDroppedPayload,
  RoomJoinAck,
  RoomJoinPayload,
  RoomPhase,
  RoomUnlockAck,
  RoomUnlockPayload,
  StoryExportedPayload,
  RoundStartPayload,
  RoundSubmitPayload,
  RoundWaitingPayload,
  ServerTimerHandle,
  ServerToClientEvents,
  StatsPayload,
  Story,
  SupportConfig,
} from './events.js';
