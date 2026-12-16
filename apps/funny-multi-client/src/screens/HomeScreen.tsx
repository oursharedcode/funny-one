// SPDX-License-Identifier: AGPL-3.0-only

// Adapted from SRC/client/src/screens/HomeScreen.tsx (design §3 lists this as a
// copy; four things made it an adaptation — see below).
//
// The two modes (spec §8) are carried unchanged. A `?room=` URL parameter —
// carried by every invite link and QR code — means the visitor is joining a
// specific room; its absence means they are creating one. There is no manual
// room-code entry.
//
// 1. `wobbleEngine` is gone from both `LobbyState` constructions. ARC-3/DD-9
//    ship a single CSS recorder and T-1.6 removed the field from the contract.
// 2. The **create-mode** picker chooses the room's *content* language, and the
//    server accepts only `AUTHORED_LANGUAGES` (rooms.ts `isValidLanguage`,
//    tightened at T-2.3 so a room cannot be created in a language whose pools
//    would throw at reveal, seven rounds later). SRC offered all 15 here, which
//    against this server would fail the create with an unexplained error. The
//    join-mode picker offers every registry language — it only switches the *interface*
//    language, and i18next falls back to English for the 13 catalogues Phase 6
//    adds. T-6.1/T-6.3 widen `AUTHORED_LANGUAGES` and this list follows.
// 3. `LANGUAGES`/`isLanguage` come from `@funny/shared`; T-3.1 did not carry a
//    client-local language registry.
// 4. The stats block was copied but inert at T-3.2 (`stats:get` had no server
//    handler yet, so `stats` stayed null and the counter never rendered).
//    T-5.3 wired the handler; no client change was needed to light it up.
//
// B-15 added the multi-language room: a create-mode checkbox, sent as
// `multiLanguage` on `room:create`. In such a room each player reads the
// interface, the questions, the options and the stories in their own language
// — the host's is the flag picked here, a joiner's is the interface language
// on screen when they tap Join — so a joiner's interface is not switched to the
// room language on join. Both flag lists are `LanguageList`, the same list the
// story-language switch opens on the reveal screen and in the gallery.
//
// Step 88: the interface starts in the device's language (i18n/uiLanguage.ts),
// not always in English, and the create screen's flag starts on it, so a host
// who taps no flag creates the room in the language they read. A link's
// `?lang=` still wins — an invite's room language, or the landing page's.
//
// Step 122 (B-29): the paid code this phone keeps (packCode.ts) shows above
// Create, with the last day it works and a Remove button, and goes with every
// room created while the pack's paid part lasts. A refused code still creates
// the room; the ack says why and the lobby shows it. Once the paid part has
// ended the box says so instead, and nothing is sent. Since Step 134 the box
// also links to giving the pack as a gift, while it is on sale.
//
// B-29 (owner's picks, 2026-11-26): while a room in the picked language would
// get the free Christmas pack (`packForRoom`), the create screen wears its
// Christmas dressing — lights along the top, the gold-on-green line with the
// peeking reindeer under the subtitle, and falling snow (ChristmasDressing).
// Since Step 133 (B-29 #9, D1 A) App draws the snow, so that it carries on into
// the room: Home tells it when (`onChristmas`), and the create ack brings the
// room's pack, so the snow does not stop while the lobby waits to hear it.
//
// Step 132 (B-29, D4 A): a page App.tsx sends back here because its seat was
// given up shows a line under the subtitle saying the player was away too
// long, until the next room is made or joined.
//
// B-33 (owner decisions 2026-12-07): a professional pack's link (`?pack=dev`,
// proPack.ts) names the pack on the create screen; Create sends it, and the
// room plays the whole pack. While it is on, no Christmas dressing shows and
// no paid code goes with the room: one pack a room. Since B-36 (owner
// decisions F1 A and F4 A, 2026-12-09) the packs play in every language, so
// the link opens in the visitor's own language, as a plain Home does, and no
// flag turns the pack off; until then it opened in English and another
// language made the room an ordinary one.
//
// B-35 (owner request 2026-12-09): the pack's word ("AI SLOP", "SPATIAL") sits
// under the title instead of its name under the subtitle, and a pack room's
// invitation (`&pack=`, proPack.ts `invitePack`) dresses the join screen the
// same way — the word and the pack's background — so the invited player sees
// the room's look from the first screen.
//
// B-43 (Step 157, owner request 2026-12-16): with a paid code on this phone the
// reindeer's bubble asks for a tap and rings "Jingle!!!", and the line says
// every story in this phone's rooms is a Christmas one (D1 A, D6 A). A paid
// room's invitation (`&xmas=1`, LobbyScreen) puts the reindeer or Santa, half
// and half per page load, on its join screen, sitting on a line that says the
// game is all Christmas stories (D2 A); the screen's own QR code keeps the mark.

import { useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { socket } from '../socket';
import { homeUrl } from '../basePath';
import Wordmark from '../components/art/Wordmark';
import {
  ChristmasLights,
  ChristmasPeek,
  ChristmasSitter,
  type SitterCharacter,
} from '../components/art/ChristmasDressing';
import QRCode from '../components/QRCode';
import SourceFooter from '../components/SourceFooter';
import ScrollBox from '../components/ScrollBox';
import LanguageList from '../components/LanguageList';
import PackCodeLine from '../components/PackCodeLine';
import SupportHeart from '../components/SupportHeart';
import { hasAnyRail } from '../support';
import { CONTENT_LANGUAGES, isAuthoredLanguage } from '../storyLanguage';
import { forgetPackCode, giftArrival, linkCodeRefused, readPackCode } from '../packCode';
import { lastPaidDay } from '../packDay';
import { invitePack, proPackLink } from '../proPack';
import {
  LANGUAGES,
  NICKNAME_MAX,
  NICKNAME_MIN,
  PACKS,
  isLanguage,
  isPackPaid,
  packForRoom,
  proPackRoom,
} from '@funny/shared';
import type { LobbyState } from '../App';
import type {
  AuthoredLanguage,
  Language,
  ProPackId,
  SeasonalPackId,
  StatsPayload,
  SupportConfig,
} from '@funny/shared';

interface Props {
  onJoined: (state: LobbyState) => void;
  /**
   * Step 132: this page came back after its seat was given up (App.tsx), so
   * Home says why it is here instead of the room.
   */
  awayTooLong?: boolean;
  // T-9.4 (FM-TIER-4): drives the ♥ affordance. Optional so screen-level
  // tests that don't care about the support screen need not pass it.
  support?: SupportConfig | null;
  onOpenSupport?: () => void;
  /** Step 133: whether the Christmas dressing shows, for App's snow. */
  onChristmas?: (on: boolean) => void;
  /** B-33b: the professional pack a room made here would play, for App's background. */
  onProPack?: (pack: ProPackId | null) => void;
  /** Step 134: the pack on sale and the way to give it; null where nothing is sold. */
  gift?: { pack: SeasonalPackId; open: () => void } | null;
  /** Step 155 (B-29 #13): today a free day, so the Christmas line says the whole pack is free. */
  freeDay?: boolean;
}

const NO_SNOW_TOLD = (): void => {};
const NO_PACK_TOLD = (): void => {};

export default function HomeScreen({
  onJoined,
  awayTooLong = false,
  support = null,
  onOpenSupport = () => {},
  onChristmas = NO_SNOW_TOLD,
  onProPack = NO_PACK_TOLD,
  gift = null,
  freeDay = false,
}: Props) {
  const { t, i18n } = useTranslation();

  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get('room')?.toUpperCase() ?? '';
  const urlLang = params.get('lang');
  // The invite link of a multi-language room carries `&multi=1` (B-15), so the
  // join screen can say so before the join. It only explains: whether the room
  // is multi-language is the join ack's answer, not the link's.
  const urlMulti = params.get('multi') === '1';
  // B-43: a paid Christmas room's invitation carries `&xmas=1` (LobbyScreen).
  const urlXmas = params.get('xmas') === '1';

  const [mode, setMode] = useState<'create' | 'join'>(urlRoom ? 'join' : 'create');
  // B-33: the professional pack this page's link names; a join link has none.
  const proLink = urlRoom ? null : proPackLink();
  const [nickname, setNickname] = useState('');
  // Typed `AuthoredLanguage`, not `Language`: this value becomes the room's
  // content language, so the narrower type makes the server's constraint a
  // compile-time one on this screen. It starts on the link's language, else on
  // the interface's (the device's since Step 88), so the flag shown pressed is
  // the language on screen.
  const [language, setLanguage] = useState<AuthoredLanguage>(
    isAuthoredLanguage(urlLang)
      ? urlLang
      : isAuthoredLanguage(i18n.language)
        ? i18n.language
        : 'en',
  );
  const [multiLanguage, setMultiLanguage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roomGone, setRoomGone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<StatsPayload | null>(null);
  // A joiner who explicitly cycles the UI language must keep that choice — it
  // must not be clobbered by the room's content language on join (see join()).
  const [uiLangTouched, setUiLangTouched] = useState(false);
  // Step 122: the paid code, and the same code while it still works.
  const [packCode, setPackCode] = useState(readPackCode);
  const liveCode = packCode && isPackPaid(packCode.pack, Date.now()) ? packCode : null;
  // B-33: the professional pack a room created now would play.
  const proPack = mode === 'create' ? proPackRoom(proLink, language) : null;
  // B-35: the pack of the room an invitation asks to join, for its look alone.
  const joinPack = mode === 'join' ? invitePack(params) : null;
  // The pack whose look Home wears: its word under the title, its background.
  const lookPack = proPack ?? joinPack;
  // B-29: the Christmas dressing, while a new room here gets the free pack.
  const christmas =
    mode === 'create' && proPack === null && packForRoom(language, Date.now()) !== null;
  // B-43 (D2 A): a paid Christmas room's invitation, while its codes work, and
  // who sits on its join screen — picked once per page load.
  const xmasInvite = mode === 'join' && urlXmas && isPackPaid('chr26', Date.now());
  const [sitter] = useState<SitterCharacter>(() => (Math.random() < 0.5 ? 'reindeer' : 'santa'));
  useEffect(() => {
    onChristmas(christmas);
  }, [christmas, onChristmas]);
  // B-33b: and the pack, for App's background — before the paint, so a pack's
  // link opens on its own background, not on a frame of squiggles first.
  useLayoutEffect(() => {
    onProPack(lookPack);
  }, [lookPack, onProPack]);

  // When the invite link carries the room language (`?room=CODE&lang=ru`),
  // render the join screen in that language immediately rather than waiting for
  // the join ack to arrive.
  useEffect(() => {
    if (isLanguage(urlLang)) void i18n.changeLanguage(urlLang);
  }, [urlLang, i18n]);

  // Create mode is the host's screen (spec §8) — fetch server stats once so
  // the host sees the open-room counter and the day's image usage (§13, §15),
  // then subscribe to stats:update so the counter ticks visibly when other
  // rooms generate pictures or open/close (§26).
  useEffect(() => {
    if (mode !== 'create') return;
    socket.emit('stats:get', (s) => setStats(s));
    const onStatsUpdate = (s: StatsPayload): void => setStats(s);
    socket.on('stats:update', onStatsUpdate);
    return () => {
      socket.off('stats:update', onStatsUpdate);
    };
  }, [mode]);

  // Release the button when the failure arrives as an `error` event rather than
  // an ack.
  //
  // `room:create`'s ack has no error branch, so T-2.2's rate limiter reports a
  // hit by emitting `error` — and this screen sets `busy` before the emit and
  // clears it only inside the ack. A host who taps Create past the 5-per-minute
  // budget (or shares an IP behind CGNAT with someone who has) therefore sees
  // App's error toast and a Create button that never comes back, with a reload
  // as the only way out. Verified against the real server: an invalid
  // `room:create` never acks.
  //
  // Only the busy flag is touched — App owns the toast, and duplicating the
  // message here would show it twice.
  useEffect(() => {
    const onError = (): void => setBusy(false);
    socket.on('error', onError);
    return () => {
      socket.off('error', onError);
    };
  }, []);

  function switchLanguage(lang: AuthoredLanguage): void {
    setLanguage(lang);
    void i18n.changeLanguage(lang);
  }

  // Joiner-only UI-language control (spec §8): picking a flag switches the
  // interface language, independent of the room's content language — the host
  // fixed that and the joiner can't change it. This only touches i18n display,
  // never the `language` content state used by the host's room:create payload.
  function selectUiLanguage(lang: Language): void {
    setUiLangTouched(true);
    void i18n.changeLanguage(lang);
  }

  function removeCode(): void {
    forgetPackCode();
    setPackCode(null);
  }

  function create(): void {
    setError(null);
    setBusy(true);
    socket.emit(
      'room:create',
      {
        nickname: nickname.trim(),
        language,
        multiLanguage,
        ...(proPack ? { pack: proPack } : liveCode ? { code: liveCode.code } : {}),
      },
      (ack) => {
        setBusy(false);
        onJoined({
          roomCode: ack.roomCode,
          socketId: ack.socketId,
          hostId: ack.socketId,
          language,
          multiLanguage,
          myLanguage: language,
          players: [{ id: ack.socketId, nickname: nickname.trim(), isBot: false }],
          // An older server's ack has none: the lobby:update after it brings it.
          pack: ack.pack ?? null,
          codeError: ack.codeError ?? null,
        });
      },
    );
  }

  function join(): void {
    setError(null);
    setRoomGone(false);
    setBusy(true);
    socket.emit('room:join', { roomCode: urlRoom, nickname: nickname.trim() }, (ack) => {
      setBusy(false);
      if ('error' in ack) {
        // A stale or recycled link points at a room that no longer exists —
        // show a clear message and the escape hatch instead of a terse error.
        if (ack.error.code === 'ROOM_NOT_FOUND') {
          setRoomGone(true);
        } else {
          setError(t(`errors.${ack.error.code}`, { defaultValue: ack.error.message }));
        }
        return;
      }
      // The room language enters the client here, and this is the only place it
      // does. The server will not create a room in an unauthored language
      // (T-2.3), so this holds for every room that exists — but the ack is
      // typed `Language`, and `LobbyState` promises the narrower
      // `AuthoredLanguage` that RoundScreen needs to index `POOL_TEXTS`.
      // Narrowing at the boundary keeps that a compile-time fact everywhere
      // downstream. The failure is reachable only if a newer server meets an
      // older client mid-rollout; refusing the join is the honest outcome,
      // since joining would mean seven rounds of blank options.
      if (!isAuthoredLanguage(ack.language)) {
        setError(t('home.unsupportedLanguage'));
        return;
      }
      const roomLanguage = ack.language;
      const multi = ack.multiLanguage === true;
      // In a multi-language room (B-15) the joiner plays in the language on
      // screen now — the link's `&lang=` or the flag they tapped — so it is kept
      // and becomes their story language too. Every language is authored since
      // T-6.3; the guard only keeps the narrowing honest.
      const myLanguage = multi && isAuthoredLanguage(i18n.language) ? i18n.language : roomLanguage;
      // Otherwise default the joiner's UI to the room's content language —
      // unless they explicitly cycled to a different one on this screen, which
      // we preserve.
      if (!multi && !uiLangTouched) void i18n.changeLanguage(roomLanguage);
      onJoined({
        roomCode: urlRoom,
        socketId: ack.socketId,
        hostId: ack.hostId,
        language: roomLanguage,
        multiLanguage: multi,
        myLanguage,
        players: ack.players,
        // B-35: the room's pack, so the look the invitation gave the join
        // screen carries on. An older server's ack has none: the lobby:update
        // after it brings it.
        pack: ack.pack ?? null,
      });
    });
  }

  // Stale-link escape hatch: leave Join mode for Create mode. Strips the
  // `?room=` / `?lang=` parameters so a refresh doesn't return to the dead link.
  function startOver(): void {
    window.history.replaceState(null, '', window.location.pathname);
    setError(null);
    setRoomGone(false);
    setMode('create');
  }

  // The client half of the server's `validateNickname`; one pair of bounds
  // in @funny/shared (2–20 since Step 120, B-29 D3 A).
  const trimmedLength = nickname.trim().length;
  const nicknameValid = trimmedLength >= NICKNAME_MIN && trimmedLength <= NICKNAME_MAX;

  return (
    <div
      className={`mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 p-6 ${hasAnyRail(support) || christmas ? 'pt-14' : ''}`}
    >
      {christmas && <ChristmasLights />}
      {hasAnyRail(support) && <SupportHeart onOpen={onOpenSupport} />}
      <Wordmark tag={lookPack ? { pack: lookPack, text: PACKS[lookPack].tag } : null} />
      <p className="text-center text-gray-700">{t('home.subtitle')}</p>
      {christmas && <ChristmasPeek freeDay={freeDay} paid={liveCode !== null} />}
      {xmasInvite && !roomGone && <ChristmasSitter character={sitter} />}
      {/* Step 134: a gift link brought this visit; the pack card follows below. */}
      {liveCode && giftArrival() && (
        <p
          className="w-full break-words rounded border-2 border-pink-300 bg-white p-3 text-center font-semibold text-gray-800"
          role="status"
          data-gift={giftArrival()}
        >
          {giftArrival() === 'new'
            ? t('home.giftWelcome', { date: lastPaidDay(liveCode.pack, i18n.language) })
            : t('home.giftKept')}
        </p>
      )}
      {awayTooLong && (
        <p
          className="w-full break-words rounded border-2 border-pink-300 bg-white p-3 text-center font-semibold text-gray-800"
          role="status"
        >
          {t('home.awayTooLong')}
        </p>
      )}

      {mode === 'create' && (
        <>
          {/* Two-column row under the subtitle: a read-only "game rules" text
              box on the left, and the language picker on the right. Both are
              h-40 (160px) so the box matches the language list's height. */}
          <div className="flex w-full items-start gap-3">
            {/* Game rules — left. A centered "Game rules" title sits above a
                scrollable blurb shown in the currently selected language (it
                follows switchLanguage below). ScrollBox paints an always-visible
                scrollbar so it reads as scrollable even on mobile. */}
            <div className="flex h-40 flex-1 flex-col overflow-hidden rounded border border-amber-300 bg-white text-gray-800">
              <div className="border-b border-amber-200 py-2 text-center font-semibold">
                {t('home.gameRules')}
              </div>
              <ScrollBox className="flex-1" contentClassName="break-words p-3 text-base">
                {t('home.rules')}
              </ScrollBox>
            </div>

            {/* Scrollable language list — right, narrower (LanguageList). */}
            <LanguageList
              languages={CONTENT_LANGUAGES}
              selected={language}
              onSelect={switchLanguage}
              label="Language"
            />
          </div>

          <input
            className="w-full rounded border border-amber-300 p-3 text-lg"
            placeholder={t('home.nicknamePlaceholder')}
            value={nickname}
            maxLength={NICKNAME_MAX}
            onChange={(e) => setNickname(e.target.value)}
          />

          {/* B-15: a multi-language room. The hint stays visible so the host
              knows what ticking it does before they do. */}
          <label className="flex w-full items-start gap-3 text-gray-800">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 flex-shrink-0 accent-pink-500"
              checked={multiLanguage}
              onChange={(e) => setMultiLanguage(e.target.checked)}
            />
            <span>
              <span className="font-semibold">{t('home.multiLanguage')}</span>
              <span className="block text-sm text-gray-600">{t('home.multiLanguageHint')}</span>
            </span>
          </label>

          {/* Step 122: the paid code this phone keeps; Remove forgets it. Not
              while a professional pack is on (B-33): it would not go. */}
          {proPack ? null : packCode ? (
            <div className="flex w-full items-start gap-3 rounded border border-amber-300 bg-white p-3">
              <div className="min-w-0 flex-1 break-words">
                {liveCode ? (
                  <>
                    <PackCodeLine code={packCode.code} />
                    <p className="text-sm text-gray-600">
                      {t('home.packCodeHint', { date: lastPaidDay(packCode.pack, i18n.language) })}
                    </p>
                    {gift?.pack === packCode.pack && (
                      <button
                        type="button"
                        className="mt-1 text-sm font-semibold text-pink-600 underline"
                        onClick={gift.open}
                        data-home-gift
                      >
                        🎁 {t('pay.giftButton')}
                      </button>
                    )}
                  </>
                ) : (
                  <p className="text-gray-700">{t('home.packEnded')}</p>
                )}
              </div>
              <button
                className="flex-shrink-0 text-sm text-gray-600 underline"
                onClick={removeCode}
              >
                {t('home.packCodeRemove')}
              </button>
            </div>
          ) : (
            linkCodeRefused() && (
              <p className="w-full text-center text-sm text-red-600" role="alert">
                {t('errors.CODE_INVALID')}
              </p>
            )
          )}

          <button
            className="w-full rounded bg-pink-500 py-3 font-display text-xl font-semibold text-white disabled:bg-gray-300 disabled:text-gray-500"
            disabled={!nicknameValid || busy}
            onClick={create}
          >
            {t('home.create')}
          </button>

          {stats && (
            <div className="text-center text-sm text-gray-600">
              <p>{t('home.openRooms', { count: stats.openRooms })}</p>
              {/* The daily cap limits live generation only. A library-only
                  server (D-7) makes no new pictures, so it has nothing to cap
                  and the caption is left out (B-13). */}
              {stats.liveGeneration && (
                <p>
                  {t('home.imagesToday', {
                    total: stats.imagesLimit,
                  })}
                </p>
              )}
            </div>
          )}
        </>
      )}

      {mode === 'join' && roomGone && (
        <div className="flex w-full flex-col items-center gap-4">
          <p className="text-center text-gray-700">{t('home.roomGone')}</p>
          <button
            className="w-full rounded bg-pink-500 py-3 font-display text-xl font-semibold text-white"
            onClick={startOver}
          >
            {t('home.createNew')}
          </button>
        </div>
      )}

      {mode === 'join' && !roomGone && (
        <>
          {/* Same two-column row as the host screen: the "game rules" box on
              the left (centered title above a scrollable blurb), language picker
              on the right. Here the flags switch the interface language only
              (spec §8) — the room's content language is fixed by the host, so
              this list stays at the full registry. In a
              multi-language room the language picked here is also the one this
              player's questions, options and stories come in (B-15). */}
          <div className="flex w-full items-start gap-3">
            <div className="flex h-40 flex-1 flex-col overflow-hidden rounded border border-amber-300 bg-white text-gray-800">
              <div className="border-b border-amber-200 py-2 text-center font-semibold">
                {t('home.gameRules')}
              </div>
              <ScrollBox className="flex-1" contentClassName="break-words p-3 text-base">
                {t('home.rules')}
              </ScrollBox>
            </div>

            <LanguageList
              languages={LANGUAGES}
              selected={i18n.language}
              onSelect={selectUiLanguage}
              label={t('home.uiLanguage')}
            />
          </div>

          {/* B-15: in a multi-language room the flags above also pick the
              language this player's questions, options and stories come in. */}
          {urlMulti && (
            <div className="w-full text-center">
              <p className="text-sm font-semibold text-pink-600">{t('home.multiLanguage')}</p>
              <p className="text-sm text-gray-600">{t('home.multiLanguageHint')}</p>
            </div>
          )}

          <div className="w-full text-center">
            <p className="text-sm text-gray-600">{t('home.joining')}</p>
            <p className="font-display text-4xl font-bold tracking-widest text-pink-500">
              {urlRoom}
            </p>
          </div>

          {/* Mirror the lobby's QR pattern: show the same join link as a QR
              so a joiner can pass their phone to nearby friends instead of
              re-typing the room code or chasing a fresh link. The encoded
              URL preserves `?lang=`, `&multi=1` and (B-35) `&pack=` when
              present, matching LobbyScreen. */}
          <div className="flex flex-col items-center gap-2 rounded bg-white p-4">
            <QRCode
              value={`${homeUrl()}?room=${urlRoom}${urlLang ? `&lang=${urlLang}` : ''}${
                urlMulti ? '&multi=1' : ''
              }${joinPack ? `&pack=${joinPack}` : ''}${urlXmas ? '&xmas=1' : ''}`}
              size={160}
            />
            <p className="text-xs text-gray-600">{t('lobby.qrCaption')}</p>
          </div>

          <input
            className="w-full rounded border border-amber-300 p-3 text-lg"
            placeholder={t('home.nicknamePlaceholder')}
            value={nickname}
            maxLength={NICKNAME_MAX}
            onChange={(e) => setNickname(e.target.value)}
          />

          <button
            className="w-full rounded bg-pink-500 py-3 font-display text-xl font-semibold text-white disabled:bg-gray-300 disabled:text-gray-500"
            disabled={!nicknameValid || busy}
            onClick={join}
          >
            {t('home.join')}
          </button>

          {error && (
            <div className="flex w-full flex-col items-center gap-3">
              <p className="text-center text-red-500">{error}</p>
              <button
                className="w-full rounded border-2 border-pink-500 bg-white py-3 font-display text-xl font-semibold text-pink-500"
                onClick={startOver}
              >
                {t('home.createNew')}
              </button>
            </div>
          )}
        </>
      )}

      <SourceFooter sourceQr={mode === 'create'} privacyLink />
    </div>
  );
}
