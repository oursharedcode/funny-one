// SPDX-License-Identifier: AGPL-3.0-only

// Adapted from SRC/client/src/App.tsx. The phase machine, the socket
// subscription set, the forward slide-fade (spec §17) and the two overlays
// (transient error toast, host's player-lost notice) are carried as-is.
//
// One change: `wobbleEngine` is gone from `LobbyState` and from the
// `lobby:update` handler. ARC-3/DD-9 ship a single CSS recorder, so the field
// was removed from the socket contract in T-2.1 — carrying it here would mean
// storing a value the server no longer sends.
//
// Step 132 (B-29, owner decision D4 A): a page that comes back to a new
// connection, not its old one, has lost its seat: the server removed it when
// the player's window ran out (or the server restarted). In the lobby or a
// round that page used to sit on a screen that never moved again; it now goes
// Home, which says the player was away too long. A reveal or end screen stays,
// since the story and the gallery on it are this page's own.
//
// Step 133 (B-29 #9, owner decisions D1 A and D3 A): Home's snow falls behind
// every screen of a room whose pack is on — drawn here, between the doodle and
// the screens, so that it neither slides with them nor starts over between
// them — and comes and goes on every phone with the host's switch. While the
// pack is on, every tap and key press also readies the bell a golden story's
// reveal rings (revealBell.ts), since a phone sounds only after a tap.
//
// B-27 (b): a server shutting down for a deploy says so (`server:restarting`)
// before its connections close, and every room on it ends. In a lobby or a
// round a notice covers the screen — this game cannot go on, and Home comes
// back in a minute — and the new connection then goes Home without the "away
// too long" line. A story or the end screen stays, under a notice the player
// closes; on Home the updating toast is all there is to say.
//
// B-43 (Step 156, owner decisions D3 A and D4 A): every room screen shows the
// player's own name, fixed at the top-left, and the host's screen the players
// who dropped out of the game under way (`room:dropped`) — RoomHeader.

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import HomeScreen from './screens/HomeScreen';
import LobbyScreen from './screens/LobbyScreen';
import RoundScreen from './screens/RoundScreen';
import WaitingScreen from './screens/WaitingScreen';
import RevealScreen from './screens/RevealScreen';
import EndScreen from './screens/EndScreen';
import BackgroundDoodle from './components/art/BackgroundDoodle';
import { Snowfall } from './components/art/ChristmasDressing';
import PayScreen from './components/PayScreen';
import RoomHeader from './components/RoomHeader';
import SupportScreen from './components/SupportScreen';
import { hasAnyRail } from './support';
import { trackChristmasGame, trackProGame, trackSupportOpen } from './funnel';
import { clearPayLink, payLinkPack, type PayDoor } from './pay';
import { isStoreShell } from './storeShell';
import { canUnlockRoom } from './packCode';
import { coolRevealBell, wakeRevealBell, warmRevealBell } from './revealBell';
import { screenSlide } from './styles/motion';
import { socket } from './socket';
import { setReloadSafe } from './swReload';
import { baseUrl, withBase, serverOrigin } from './basePath';
import { APP_VERSION } from './version';
import type {
  AuthoredLanguage,
  ClientConfig,
  DroppedPlayer,
  ErrorPayload,
  GalleryReadyPayload,
  GameRestartReadyPayload,
  LobbyUpdatePayload,
  SeasonalPackId,
  PayConfig,
  Player,
  PlayerLostPayload,
  ProPackId,
  RevealStartPayload,
  RoundStartPayload,
  RoomDroppedPayload,
  RoomPack,
  RoundWaitingPayload,
  SupportConfig,
} from '@funny/shared';
import {
  BASE_CONTENT,
  SLOT_COUNT,
  isFreeDay,
  isGolden,
  isPackFree,
  isProPackId,
  parseFreeDays,
  seatBotNumber,
} from '@funny/shared';

export type GamePhase = 'home' | 'lobby' | 'writing' | 'waiting' | 'reveal' | 'end';

/** The phases a lost seat strands a page in (Step 132). */
const SEATED_PHASES: ReadonlySet<GamePhase> = new Set(['lobby', 'writing', 'waiting']);

/** What counts as a tap or a key press, the moments a phone may start sound. */
const WAKE_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'] as const;

/**
 * Drops an invite link's join parameters from the address, so the Home a
 * player is sent back to is the create screen, not a join to a room that has
 * gone on without them. Anything else the address carries stays.
 */
function leaveJoinLink(): void {
  const url = new URL(window.location.href);
  // B-35: an invitation's pack goes with the invitation; a pack link's stays.
  if (url.searchParams.has('room')) url.searchParams.delete('pack');
  for (const name of ['room', 'lang', 'multi', 'xmas']) url.searchParams.delete(name);
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}

export interface LobbyState {
  roomCode: string;
  socketId: string;
  hostId: string;
  /**
   * The room's content language.
   *
   * Narrowed to `AuthoredLanguage`, not `Language`: the server refuses to
   * create a room in a language whose answer pools are not authored (T-2.3's
   * `isValidLanguage`), so every room that exists is one this client can fully
   * render — and RoundScreen needs exactly that guarantee to index
   * `POOL_TEXTS`, which is keyed by `AuthoredLanguage`. Stating it here makes
   * it a compile-time fact for every screen instead of a cast in each one.
   * HomeScreen does the narrowing where the value enters the client (T-3.3).
   */
  language: AuthoredLanguage;
  /** Whether the host ticked "multi-language room" (B-15); from the join ack for joiners. */
  multiLanguage: boolean;
  /**
   * The language this player reads the questions, the options and the stories
   * in by default: their own in a multi-language room (B-15), the room's in
   * any other. The story-language switch on the reveal screen and in the
   * gallery can still show a story in any language.
   */
  myLanguage: AuthoredLanguage;
  players: Player[];
  /**
   * The Christmas pack the room was offered and whether the host has it on
   * (Step 117, owner decision 3A); null for a room offered none. From
   * `lobby:update`, which every player gets right after creating or joining,
   * and for the host from the create ack before it (Step 133).
   */
  pack: RoomPack | null;
  /**
   * Why the code Home sent with `room:create` did not make the room paid
   * (Step 122): shown once in the lobby, next to the unlock button. Absent
   * for a joiner and for a room the code opened.
   */
  codeError?: ErrorPayload | null;
}

export default function App() {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<GamePhase>('home');
  const [lobby, setLobby] = useState<LobbyState | null>(null);
  const [round, setRound] = useState<RoundStartPayload | null>(null);
  const [waiting, setWaiting] = useState<RoundWaitingPayload | null>(null);
  const [reveal, setReveal] = useState<RevealStartPayload | null>(null);
  const [readyIds, setReadyIds] = useState<string[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [gallery, setGallery] = useState<GalleryReadyPayload | null>(null);
  // Nickname of a player lost after the §7 grace window; drives the host's
  // notice banner (spec §12). Only the host's client ever receives the event.
  const [lostPlayer, setLostPlayer] = useState<string | null>(null);
  // B-43: the players who dropped out of the game under way, as the server
  // last listed them. Only the host's client ever receives the list.
  const [dropped, setDropped] = useState<readonly DroppedPlayer[]>([]);
  // Step 132: Home's "you were away too long" line, until the next room.
  const [awayTooLong, setAwayTooLong] = useState(false);
  // B-27 (b): the server's restart notice — 'seated' over a lobby or a round,
  // whose game cannot go on; 'kept' over a story or the end screen, which
  // stay. The ref tells the next connection a seated page lost its room to
  // the restart, not to being away.
  const [restart, setRestart] = useState<'seated' | 'kept' | null>(null);
  const restartedRef = useRef(false);
  // Step 133: whether Home wears its Christmas dressing, as Home last said.
  const [homeChristmas, setHomeChristmas] = useState(false);
  // B-33b: the professional pack a room made on Home would play, as Home last said.
  const [homeProPack, setHomeProPack] = useState<ProPackId | null>(null);
  // And whether this phone's own story is golden: the one it writes in round 0
  // (everyone starts on their own) and the one it is shown at the reveal.
  const [ownGolden, setOwnGolden] = useState(false);
  // The socket handlers below are registered once, so they read the phase here.
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  const [error, setError] = useState<string | null>(null);
  // T-9.4/T-9.4a (FM-TIER-3/4): the support rails, fetched once at start-up so
  // Home's ♥ can show before any room exists. null until the fetch resolves
  // or fails — either way that means "no rails, no ♥" (see hasAnyRail).
  const [support, setSupport] = useState<SupportConfig | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  // Step 123 (B-29): what the server sells this visitor and by which rail,
  // from the same fetch — undefined until it answers, null when nothing is on
  // sale or the server cannot be reached. And the pay page: open from the
  // first render for a pay link (`?pay=x26`, where the landing site's /x26
  // forwards), later from the end screen's pay card. Never in the Android app.
  const [pay, setPay] = useState<PayConfig | null | undefined>(undefined);
  const [payPage, setPayPage] = useState<{ pack: SeasonalPackId; door: PayDoor } | null>(() => {
    const linked = payLinkPack();
    return linked ? { pack: linked, door: 'link' } : null;
  });
  // Step 155 (B-29 #13): the days the Christmas pack plays whole and free,
  // from the same fetch — none until it answers or when it fails. Read against
  // this phone's clock at every render, for the day's line and no pay card.
  const [freeDays, setFreeDays] = useState<readonly string[]>([]);
  const freeDay = isFreeDay(freeDays, Date.now());

  function closePayPage(): void {
    setPayPage(null);
    clearPayLink();
  }

  // Step 124: a code just paid for opens the room this phone is in, as the
  // lobby's "Use my Christmas pack here" would (PackUnlock) — from the next
  // game on the end screen. A refusal leaves that button to say why.
  function onPaid(code: string): void {
    if (lobby && canUnlockRoom(lobby.pack, lobby.language)) {
      socket.emit('room:unlock', { code }, () => {});
    }
  }

  // Both entry points (Home's ♥, the end screen) open the sheet through here,
  // so the funnel counts an opening once, wherever it came from (Step 72).
  function openSupport(): void {
    trackSupportOpen();
    setSupportOpen(true);
  }

  useEffect(() => {
    let cancelled = false;
    // Check the response's shape, not `res.ok`: a server without this route
    // (production, until its next deploy) answers the path with index.html at
    // status 200. `res.json()` throws on that HTML body, which the catch below
    // treats the same as "offline" — no rails, no ♥.
    fetch(serverOrigin() + withBase('config'))
      .then((res) => res.json())
      .then((data: Partial<ClientConfig> | null) => {
        if (cancelled) return;
        if (data?.support) setSupport(data.support);
        setPay(data?.pay ?? null);
        // A list that is not one of real days is none.
        const days = Array.isArray(data?.freeDays) ? data.freeDays.join(' ') : '';
        setFreeDays(parseFreeDays(days) ?? []);
      })
      .catch(() => {
        // No config route reachable — leave support at null; nothing is on sale.
        if (!cancelled) setPay(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onRoundStart = (data: RoundStartPayload): void => {
      if (data.roundNumber === 0) setOwnGolden(isGolden(data.content ?? BASE_CONTENT));
      setRound(data);
      setWaiting(null);
      setReveal(null);
      setReadyIds([]);
      setGallery(null);
      setLostPlayer(null);
      setPhase('writing');
    };
    const onRoundWaiting = (data: RoundWaitingPayload): void => {
      setWaiting(data);
      setPhase('waiting');
    };
    const onRevealStart = (data: RevealStartPayload): void => {
      setReveal(data);
      setRound(null);
      setWaiting(null);
      setPhase('reveal');
    };
    const onLobbyUpdate = (data: LobbyUpdatePayload): void => {
      setLobby((prev) =>
        prev
          ? {
              ...prev,
              players: data.players,
              hostId: data.hostId,
              pack: data.pack ?? null,
            }
          : prev,
      );
    };
    const onRestartReady = (data: GameRestartReadyPayload): void => {
      setReadyIds(data.readyIds);
    };
    const onGameOver = (): void => {
      setGameOver(true);
      setLostPlayer(null);
      setDropped([]);
      setPhase('end');
    };
    const onGalleryReady = (data: GalleryReadyPayload): void => {
      setGallery(data);
    };
    const onPlayerLost = (data: PlayerLostPayload): void => {
      setLostPlayer(data.nickname);
    };
    const onRoomDropped = (data: RoomDroppedPayload): void => {
      setDropped(Array.isArray(data?.players) ? data.players : []);
    };
    const onError = (data: ErrorPayload): void => {
      // Localize via the error code; fall back to the server's message text.
      setError(t(`errors.${data.code}`, { defaultValue: data.message }));
      window.setTimeout(() => setError(null), 3000);
    };
    // B-27 (b): see the header.
    const onRestarting = (): void => {
      setLostPlayer(null);
      if (phaseRef.current === 'home') {
        onError({ code: 'SERVER_UPDATING', message: '' });
        return;
      }
      const seated = SEATED_PHASES.has(phaseRef.current);
      restartedRef.current = seated;
      setRestart(seated ? 'seated' : 'kept');
    };
    // Step 132: a connection that is not the old one recovered means the seat
    // is gone (see the header). Inside its window the old one always recovers,
    // with what it missed delivered before this runs.
    const onConnect = (): void => {
      if (socket.recovered || !SEATED_PHASES.has(phaseRef.current)) return;
      const restarted = restartedRef.current;
      restartedRef.current = false;
      setRestart(null);
      leaveJoinLink();
      setLobby(null);
      setRound(null);
      setWaiting(null);
      setReveal(null);
      setReadyIds([]);
      setGameOver(false);
      setGallery(null);
      setLostPlayer(null);
      setDropped([]);
      setAwayTooLong(!restarted);
      setPhase('home');
    };
    socket.on('connect', onConnect);
    socket.on('server:restarting', onRestarting);
    socket.on('round:start', onRoundStart);
    socket.on('round:waiting', onRoundWaiting);
    socket.on('reveal:start', onRevealStart);
    socket.on('lobby:update', onLobbyUpdate);
    socket.on('game:restartReady', onRestartReady);
    socket.on('game:over', onGameOver);
    socket.on('gallery:ready', onGalleryReady);
    socket.on('player:lost', onPlayerLost);
    socket.on('room:dropped', onRoomDropped);
    socket.on('error', onError);
    return () => {
      socket.off('connect', onConnect);
      socket.off('server:restarting', onRestarting);
      socket.off('round:start', onRoundStart);
      socket.off('round:waiting', onRoundWaiting);
      socket.off('reveal:start', onRevealStart);
      socket.off('lobby:update', onLobbyUpdate);
      socket.off('game:restartReady', onRestartReady);
      socket.off('game:over', onGameOver);
      socket.off('gallery:ready', onGalleryReady);
      socket.off('player:lost', onPlayerLost);
      socket.off('room:dropped', onRoomDropped);
      socket.off('error', onError);
    };
  }, []);

  // B-26: a new version reloads the page only on Home, with the support sheet
  // and the pay page shut — anywhere else the reload would drop this player
  // out of the room, or take the page from under someone about to pay.
  const payPageOpen = payPage !== null;
  useEffect(() => {
    setReloadSafe(phase === 'home' && !supportOpen && !payPageOpen);
  }, [phase, supportOpen, payPageOpen]);

  // Step 117 (D2 A): the Christmas funnel's first step — a game under way in a
  // room that was offered the Christmas stories, switched on or off. The
  // funnel counts it once per page load.
  // Step 130: and whether bots took empty seats — the roster with them reaches
  // every player before round 0 does.
  // B-33: a professional pack's room is no Christmas room — no snow, no
  // bell, no Christmas count — and counts a game of its own while it is on.
  const roomPack = lobby?.pack ?? null;
  const proPack = roomPack && isProPackId(roomPack.id) ? roomPack : null;
  const pack = proPack ? null : roomPack;
  const roundNumber = round?.roundNumber ?? null;
  const withBots = lobby?.players.some((p) => seatBotNumber(p.id) !== null) ?? false;
  useEffect(() => {
    if (phase === 'writing' && roundNumber === 0 && pack) trackChristmasGame(pack.on, withBots);
  }, [phase, roundNumber, pack, withBots]);
  const proGameId = proPack?.on && isProPackId(proPack.id) ? proPack.id : null;
  useEffect(() => {
    if (phase === 'writing' && roundNumber === 0 && proGameId) trackProGame(proGameId);
  }, [phase, roundNumber, proGameId]);
  // B-33b: the pack's own background — on Home while a room made there would
  // play the pack, and in the room, lobby to end screen, while it is on; the
  // host's switch takes it off every phone and brings it back, as the snow.
  const backgroundPack = phase === 'home' ? homeProPack : proGameId;

  // Step 133: the snow, and the bell readied at every tap, while the pack is on.
  const packOn = pack?.on === true;
  const snowing = phase === 'home' ? homeChristmas : packOn;
  useEffect(() => {
    if (!packOn) return;
    const options = { capture: true, passive: true };
    for (const name of WAKE_EVENTS) window.addEventListener(name, wakeRevealBell, options);
    return () => {
      for (const name of WAKE_EVENTS) window.removeEventListener(name, wakeRevealBell, options);
    };
  }, [packOn]);
  // On the phone whose story is golden, the bell is kept warm from the last
  // round until it rings as the reveal opens (revealBell.ts). The reveal is
  // part of it, so the warmth does not lapse in between.
  const lastRound = roundNumber === SLOT_COUNT - 1 && (phase === 'writing' || phase === 'waiting');
  const bellWarm = ownGolden && (lastRound || phase === 'reveal');
  useEffect(() => {
    if (!bellWarm) return;
    warmRevealBell();
    return coolRevealBell;
  }, [bellWarm]);

  // "Create a new room" on the host notice (spec §12): end the current game
  // for everyone (game:end → game:over → room deleted), then reload to a fresh
  // Create-mode Home screen.
  function createNewRoom(): void {
    socket.emit('game:end');
    window.location.assign(baseUrl());
  }

  // B-43: this phone's own name, on every screen of the room.
  const ownName =
    phase !== 'home' ? lobby?.players.find((p) => p.id === lobby.socketId)?.nickname : undefined;

  let body: JSX.Element;
  if (phase === 'end' && lobby) {
    body = (
      <EndScreen
        lobby={lobby}
        readyIds={readyIds}
        gameOver={gameOver}
        gallery={gallery}
        support={support}
        onOpenSupport={openSupport}
        pay={pay ?? null}
        onOpenPay={(pack) => setPayPage({ pack, door: 'card' })}
        freeDay={freeDay}
      />
    );
  } else if (phase === 'reveal' && reveal && lobby) {
    body = (
      <RevealScreen
        reveal={reveal}
        roomLanguage={lobby.language}
        defaultLanguage={lobby.myLanguage}
        onContinue={() => setPhase('end')}
      />
    );
  } else if (phase === 'writing' && round && lobby) {
    body = (
      <RoundScreen
        round={round}
        language={lobby.myLanguage}
        multiLanguage={lobby.multiLanguage}
        isHost={lobby.socketId === lobby.hostId}
      />
    );
  } else if (phase === 'waiting' && waiting) {
    body = <WaitingScreen waiting={waiting} content={round?.content} />;
  } else if (phase === 'lobby' && lobby) {
    body = (
      <LobbyScreen
        lobby={lobby}
        onLeave={() => {
          setLobby(null);
          setPhase('home');
        }}
        freeDay={freeDay}
      />
    );
  } else {
    body = (
      <HomeScreen
        onJoined={(state) => {
          setAwayTooLong(false);
          setRestart(null);
          setDropped([]);
          setLobby(state);
          setPhase('lobby');
        }}
        awayTooLong={awayTooLong}
        support={support}
        onOpenSupport={openSupport}
        onChristmas={setHomeChristmas}
        onProPack={setHomeProPack}
        gift={
          pay && !isStoreShell() && isPackFree(pay.pack, Date.now())
            ? { pack: pay.pack, open: () => setPayPage({ pack: pay.pack, door: 'home' }) }
            : null
        }
        freeDay={freeDay}
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <BackgroundDoodle pack={backgroundPack} />
      {snowing && <Snowfall />}
      <div className="relative min-h-screen overflow-x-hidden">
        {/* Forward slide-fade per spec §17 — see `screenSlide`, which holds the
            values precisely so that they stay direction-independent. No
            `mode="wait"`: the outgoing screen leaves as the incoming arrives. */}
        <AnimatePresence initial={false}>
          <motion.div
            key={phase}
            data-phase={phase}
            className="absolute inset-0 overflow-y-auto"
            {...screenSlide}
          >
            {body}
          </motion.div>
        </AnimatePresence>
      </div>
      {lobby && ownName && (
        <RoomHeader nickname={ownName} dropped={lobby.socketId === lobby.hostId ? dropped : []} />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-1 right-1 z-40 rounded bg-white/70 px-1.5 py-0.5 text-[10px] leading-none text-gray-500"
      >
        v{APP_VERSION}
      </div>
      {error && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded bg-red-500 px-4 py-2 text-white shadow"
        >
          {error}
        </div>
      )}
      {lostPlayer && (
        <div
          role="alert"
          className="fixed left-1/2 top-4 z-50 flex w-[min(92vw,28rem)] -translate-x-1/2 flex-col gap-3 rounded-xl border-2 border-pink-500 bg-white p-4 shadow-lg"
        >
          <p className="text-center font-semibold text-gray-800">
            {t('playerLost.label', { nickname: lostPlayer })}
          </p>
          <div className="flex gap-2">
            <button
              className="flex-1 rounded bg-pink-500 py-3 font-semibold text-white"
              onClick={() => setLostPlayer(null)}
            >
              {t('playerLost.ignore')}
            </button>
            <button
              className="flex-1 rounded border-2 border-pink-500 bg-white py-3 font-semibold text-pink-500"
              onClick={createNewRoom}
            >
              {t('playerLost.newRoom')}
            </button>
          </div>
        </div>
      )}
      {restart === 'seated' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4">
          <div
            role="alert"
            className="flex w-[min(92vw,28rem)] flex-col items-center gap-3 rounded-xl border-2 border-pink-500 bg-white p-5 text-center shadow-lg"
          >
            <p className="text-lg font-bold text-gray-800">{t('restart.title')}</p>
            <p className="text-gray-700">{t('restart.seated')}</p>
            <span
              aria-hidden="true"
              className="h-7 w-7 animate-spin rounded-full border-4 border-pink-200 border-t-pink-500 motion-reduce:animate-none"
            />
          </div>
        </div>
      )}
      {restart === 'kept' && (
        <div
          role="alert"
          className="fixed left-1/2 top-4 z-50 flex w-[min(92vw,28rem)] -translate-x-1/2 flex-col gap-3 rounded-xl border-2 border-pink-500 bg-white p-4 text-center shadow-lg"
        >
          <p className="font-semibold text-gray-800">{t('restart.title')}</p>
          <p className="text-gray-700">{t('restart.kept')}</p>
          <button
            className="rounded bg-pink-500 py-3 font-semibold text-white"
            onClick={() => setRestart(null)}
          >
            {t('restart.ok')}
          </button>
        </div>
      )}
      {supportOpen && support && hasAnyRail(support) && (
        <SupportScreen support={support} onClose={() => setSupportOpen(false)} />
      )}
      {payPage && !isStoreShell() && (
        <PayScreen
          pack={payPage.pack}
          pay={pay}
          door={payPage.door}
          onClose={closePayPage}
          onPaid={onPaid}
        />
      )}
    </MotionConfig>
  );
}
