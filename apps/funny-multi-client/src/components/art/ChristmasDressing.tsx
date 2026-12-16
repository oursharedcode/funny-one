// SPDX-License-Identifier: AGPL-3.0-only

// Home's Christmas dressing (B-29, owner's picks "2 and 4, and slow falling
// big snow crystals", 2026-11-26): what tells a host at a glance that a new
// room comes with the free Christmas pack. HomeScreen shows it on the create
// screen only while a room in the picked language would get the pack
// (`packForRoom`): in its 20 languages, until the free part ends.
//
// - `ChristmasLights`: a string of red, green and gold bulbs along the top
//   edge, twinkling one colour after another.
// - `ChristmasPeek`: the gold-on-green line saying so, with the video's
//   reindeer (public/reindeer/, videoCharacter.ts) peeking up from behind it,
//   both hooves raised with a gold handbell in each (owner, 2026-11-26), and
//   a speech bubble; a tap on either rings the clips' sleigh bells, shakes the
//   reindeer and swings the bells.
// - `Snowfall`: big six-armed snow crystals falling slowly behind the page.
//   App draws it, over the background doodle and under the screens (Step 133,
//   B-29 #9, D1 A): on Home while the dressing shows, and in the room — lobby,
//   rounds, waiting, reveal, end — while the room's pack is on, so it comes
//   and goes with the host's switch and carries on from Home into the room
//   without starting over.
//
// All three are pictures: the lights and the snow are aria-hidden, and the
// line is plain text. Under prefers-reduced-motion nothing moves (index.css);
// the snow then stays where it would rest.
//
// B-43 (Step 157, owner request 2026-12-16): on a phone that holds a paid code
// the reindeer's bubble says "Press me" on a touch screen and "Click me" with
// a mouse (D1 A), and "Jingle!!!" while the bells ring; the line says every
// story in this phone's rooms is a Christmas story (D6 A). And a paid room's
// invitation dresses its join screen with `ChristmasSitter`: the reindeer or
// Santa, half and half per page load, sitting on the line that says the game
// is all Christmas stories, with the same bubble and bells (D2 A).

import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { withBase } from '../../basePath';
import { SLEIGH_BELLS_PATH } from '../../clipSound';
import { REINDEER, SANTA, type CharacterRig } from '../../videoCharacter';

/** Not the full strength, as on the landing page's buttons. */
export const PEEK_BELLS_VOLUME = 0.5;
/** "Jingle!!!" stays this long when the bells cannot sound. */
const SILENT_JINGLE_MS = 1200;
/** And no longer than this from the tap, unless the bells have started by then. */
const LONGEST_JINGLE_MS = 8000;
/** Once they sound, no longer than this past their end, should no end be heard. */
const AFTER_END_MS = 1000;

/**
 * The sleigh bells a tap rings, and whether they are ringing now: from the
 * tap until the sound ends, or a moment when the browser will not sound.
 * Bells that load slowly keep the word until they end, however late they
 * started. `taps` counts the taps, for the shake and the bells' swing.
 */
function useBells(): { ring: () => void; ringing: boolean; taps: number } {
  const bells = useRef<HTMLAudioElement | null>(null);
  const quiet = useRef<number | undefined>(undefined);
  const [taps, setTaps] = useState(0);
  const [ringing, setRinging] = useState(false);
  // Leaving the screen stops the timer only: the bells ring on to their end.
  useEffect(() => () => window.clearTimeout(quiet.current), []);
  const stop = (afterMs: number): void => {
    window.clearTimeout(quiet.current);
    quiet.current = window.setTimeout(() => setRinging(false), afterMs);
  };
  const ring = (): void => {
    if (!bells.current && typeof window.Audio === 'function') {
      const audio = new window.Audio(withBase(SLEIGH_BELLS_PATH));
      audio.addEventListener('ended', () => stop(0));
      audio.addEventListener('playing', () => {
        const left = (audio.duration - audio.currentTime) * 1000;
        if (Number.isFinite(left)) stop(Math.max(0, left) + AFTER_END_MS);
      });
      bells.current = audio;
    }
    setRinging(true);
    stop(LONGEST_JINGLE_MS);
    const a = bells.current;
    if (a) {
      a.volume = PEEK_BELLS_VOLUME;
      a.currentTime = 0;
      // A tap may sound; a browser that still refuses leaves it silent.
      a.play().catch(() => stop(SILENT_JINGLE_MS));
    } else {
      stop(SILENT_JINGLE_MS);
    }
    setTaps((n) => n + 1);
  };
  return { ring, ringing, taps };
}

/** "Press me" where the finger is the pointer, "Click me" where a mouse is (D1 A). */
function pressMe(t: TFunction): string {
  const touch =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return t(touch ? 'home.pressMe' : 'home.clickMe');
}

/**
 * The speech bubble, its tail towards the character on its right. Its button
 * is laid out left to right in every language (`dir="ltr"`), so the tail
 * always meets the character; the words keep their own direction.
 */
function Bubble({ children }: { children: string }) {
  return (
    <span className="relative mt-2 min-w-0 rounded-2xl border-2 border-red-500 bg-white px-3 py-1.5 font-display text-sm font-semibold leading-snug text-red-600 shadow-sm">
      <bdi>{children}</bdi>
      <span
        aria-hidden="true"
        className="absolute -right-[7px] top-3 h-3 w-3 rotate-45 border-r-2 border-t-2 border-red-500 bg-white"
      />
    </span>
  );
}

const BULB_COLOURS = ['#dc2626', '#16a34a', '#f59e0b'] as const;
// Enough 48 px bulbs for a 2880 px wide window; the rest are cut off.
const BULBS = 60;

export function ChristmasLights() {
  return (
    <div
      aria-hidden="true"
      data-testid="christmas-lights"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-9 overflow-hidden"
    >
      {Array.from({ length: BULBS }, (_, index) => (
        <svg key={index} className="h-9 w-12 flex-shrink-0" viewBox="0 0 48 36" fill="none">
          <path d="M0 3 Q24 17 48 3" stroke="#14532d" strokeWidth="2" />
          <rect x="21" y="9" width="6" height="6" rx="1" fill="#166534" />
          <g
            className="xmas-bulb"
            style={{
              color: BULB_COLOURS[index % 3],
              animationDelay: `${(index % 3) * 0.55 + (index % 2) * 0.2}s`,
            }}
          >
            <path
              d="M24 14 C17 14 16 23 18.5 28 C20 31 28 31 29.5 28 C32 23 31 14 24 14 Z"
              fill="currentColor"
            />
            <ellipse cx="21.5" cy="20" rx="1.6" ry="3" fill="#fff" opacity="0.65" />
          </g>
        </svg>
      ))}
    </div>
  );
}

/**
 * `freeDay` (Step 155, B-29 #13): on 25 December and 1 January the line says
 * the whole pack is free today, in place of "one Christmas story". `paid`
 * (Step 157, B-43): this phone holds a paid code, so the bubble asks for a
 * tap and the line says every story is a Christmas one.
 */
export function ChristmasPeek({
  freeDay = false,
  paid = false,
}: {
  freeDay?: boolean;
  paid?: boolean;
}) {
  const { t } = useTranslation();
  const { ring, ringing, taps } = useBells();
  const bubble = paid ? (ringing ? t('home.jingle') : pressMe(t)) : t('home.christmasPeek');
  const line = paid
    ? t('home.christmasPaidLine')
    : freeDay
      ? t('home.freeDay')
      : t('home.christmasLine');
  return (
    <div className="relative w-full pt-20">
      <button
        type="button"
        dir="ltr"
        className="absolute right-0 top-0 flex max-w-full items-start gap-1 rounded-xl text-left"
        onClick={ring}
      >
        <Bubble>{bubble}</Bubble>
        <span aria-hidden="true" className="xmas-peek relative block h-24 w-[120px] flex-shrink-0">
          <motion.span
            key={taps}
            className="absolute inset-y-0 left-[26px] block w-[68px]"
            style={{ originY: 1 }}
            initial={false}
            animate={taps > 0 ? { rotate: [0, -14, 12, -8, 4, 0] } : { rotate: 0 }}
            transition={{ duration: 0.7 }}
          >
            <img
              src={withBase('reindeer/torso.png')}
              alt=""
              draggable={false}
              className="absolute left-[9px] top-[48px] w-[50px]"
            />
            <BellArm arm={PEEK_ARM} x={PEEK_SHOULDER_X.left} side="left" rung={taps > 0} />
            <BellArm arm={PEEK_ARM} x={PEEK_SHOULDER_X.right} side="right" rung={taps > 0} />
            <img
              src={withBase('reindeer/head.png')}
              alt=""
              draggable={false}
              className="absolute left-0 top-[4px] w-[68px]"
            />
          </motion.span>
        </span>
      </button>
      <p className="relative z-10 rounded-full border-2 border-amber-400 bg-green-800 px-4 py-2 text-center font-display font-semibold text-amber-300 shadow">
        {line}
      </p>
    </div>
  );
}

/** A raised arm: its sprite, its size and its shoulder's height in the character's frame. */
interface ArmSpec {
  src: string;
  w: number;
  h: number;
  /** The shoulder's height in the character's own frame. */
  y: number;
}

// The raised arms, in the 68 px reindeer's own frame: each sleeve starts at
// the sweater's shoulder and turns up and out past the ears.
const PEEK_ARM: ArmSpec = { src: 'reindeer/arm.png', w: 13, h: 43, y: 56 };
const PEEK_SHOULDER_X = { left: 19, right: 49 } as const;
const ARM_TURN = 135;

function BellArm({
  arm,
  x,
  side,
  rung,
}: {
  arm: ArmSpec;
  /** The shoulder's x in the character's own frame. */
  x: number;
  side: 'left' | 'right';
  rung: boolean;
}) {
  const turn = side === 'left' ? ARM_TURN : -ARM_TURN;
  return (
    <span
      className="absolute block"
      style={{
        left: x - arm.w / 2,
        top: arm.y,
        width: arm.w,
        height: arm.h,
        transformOrigin: '50% 0',
        transform: `rotate(${turn}deg)`,
      }}
    >
      <img
        src={withBase(arm.src)}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full"
      />
      {/* The bell hangs from the hoof, upright whatever the arm's turn. */}
      <span
        data-testid="peek-bell"
        className="absolute block"
        style={{
          left: arm.w / 2 - 11,
          top: arm.h - 4,
          width: 22,
          height: 26,
          transformOrigin: '50% 0',
          transform: `rotate(${-turn}deg)`,
        }}
      >
        <span
          className="xmas-bell absolute inset-0 block"
          style={{ animationDelay: side === 'left' ? '0s' : '-0.45s' }}
        >
          <motion.span
            className="absolute inset-0 block"
            style={{ originY: 0 }}
            initial={false}
            animate={
              rung
                ? { rotate: side === 'left' ? [0, 34, -28, 20, -10, 0] : [0, -34, 28, -20, 10, 0] }
                : { rotate: 0 }
            }
            transition={{ duration: 0.9 }}
          >
            <HandBell />
          </motion.span>
        </span>
      </span>
    </span>
  );
}

function HandBell() {
  return (
    <svg className="block" width="22" height="26" viewBox="0 0 24 28" fill="none">
      <rect
        x="9.5"
        y="0.8"
        width="5"
        height="7"
        rx="2"
        fill="#dc2626"
        stroke="#2b1d14"
        strokeWidth="1.4"
      />
      <path
        d="M12 6.5 C6.5 6.5 5.5 12 5.5 17 L3 21.5 H21 L18.5 17 C18.5 12 17.5 6.5 12 6.5 Z"
        fill="#f59e0b"
        stroke="#2b1d14"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 11 C8.2 13 8 15 8 17"
        stroke="#fde68a"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="24" r="2.6" fill="#b45309" stroke="#2b1d14" strokeWidth="1.4" />
    </svg>
  );
}

// ---- B-43 (Step 157, D2 A): the join screen's sitting character -----------
//
// The clip's own sprites (videoCharacter.ts), at 0.6 of the clip's size, put
// together as the clip's rig puts them: legs, torso, arms, head. Seated, the
// torso's lowest 4 px rest on the line below and the legs hang down over its
// face, swinging; both arms are up with a bell, as Home's reindeer has them.

const SIT_SCALE = 0.6;
/** The character's frame: wide enough for the bells, the line's top at SIT_LEDGE. */
const SIT_W = 124;
const SIT_H = 140;
const SIT_LEDGE = 104;

export type SitterCharacter = 'reindeer' | 'santa';

function Sitter({ rig, taps }: { rig: CharacterRig; taps: number }) {
  const k = SIT_SCALE;
  const cx = SIT_W / 2;
  const torso = { w: rig.torso.w * k, h: rig.torso.h * k };
  const cy = SIT_LEDGE + 4 - torso.h / 2;
  const leg = { w: rig.leg.w * k, h: rig.leg.h * k };
  const head = { w: rig.head.w * k, h: rig.head.h * k };
  const arm: ArmSpec = {
    src: `${rig.folder}/arm.png`,
    w: rig.arm.w * k,
    h: rig.arm.h * k,
    y: cy + rig.shoulderY * k,
  };
  const sprite = (part: string): string => withBase(`${rig.folder}/${part}.png`);
  return (
    <motion.span
      key={taps}
      className="absolute inset-0 block"
      style={{ originY: SIT_LEDGE / SIT_H }}
      initial={false}
      animate={taps > 0 ? { rotate: [0, -10, 8, -5, 3, 0] } : { rotate: 0 }}
      transition={{ duration: 0.7 }}
    >
      {(['left', 'right'] as const).map((side) => (
        <span
          key={side}
          className="xmas-swing absolute block"
          style={{
            left: cx + (side === 'left' ? -rig.hipX : rig.hipX) * k - leg.w / 2,
            top: cy + rig.hipY * k,
            width: leg.w,
            height: leg.h,
            animationDelay: side === 'left' ? '0s' : '-1.6s',
          }}
        >
          <img
            src={sprite('leg')}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full"
          />
        </span>
      ))}
      <img
        src={sprite('torso')}
        alt=""
        draggable={false}
        className="absolute"
        style={{ left: cx - torso.w / 2, top: cy - torso.h / 2, width: torso.w, height: torso.h }}
      />
      <BellArm arm={arm} x={cx - rig.shoulderX * k} side="left" rung={taps > 0} />
      <BellArm arm={arm} x={cx + rig.shoulderX * k} side="right" rung={taps > 0} />
      <img
        src={sprite('head')}
        alt=""
        draggable={false}
        className="absolute"
        style={{
          left: cx - head.w / 2,
          top: cy + (rig.neckY - rig.head.pivotY) * k,
          width: head.w,
          height: head.h,
        }}
      />
    </motion.span>
  );
}

/**
 * A paid Christmas room's join screen (`&xmas=1`): the reindeer or Santa
 * sitting on the line "Every story in this game is a Christmas story", its
 * bubble asking for a tap; a tap rings the bells and the bubble says
 * "Jingle!!!" until they stop. The line keeps clear of the legs on its right.
 */
export function ChristmasSitter({ character }: { character: SitterCharacter }) {
  const { t } = useTranslation();
  const { ring, ringing, taps } = useBells();
  return (
    <div className="relative w-full" style={{ paddingTop: SIT_LEDGE }} data-sitter={character}>
      <button
        type="button"
        dir="ltr"
        className="absolute right-0 top-0 z-20 flex max-w-full items-start gap-1 rounded-xl text-left"
        onClick={ring}
      >
        <Bubble>{ringing ? t('home.jingle') : pressMe(t)}</Bubble>
        <span
          aria-hidden="true"
          className="relative block flex-shrink-0"
          style={{ width: SIT_W, height: SIT_H }}
        >
          <Sitter rig={character === 'santa' ? SANTA : REINDEER} taps={taps} />
        </span>
      </button>
      <p className="relative z-10 rounded-full border-2 border-amber-400 bg-green-800 py-2 pl-4 pr-20 text-center font-display font-semibold text-amber-300 shadow">
        {t('lobby.christmasPaid')}
      </p>
    </div>
  );
}

/** left %, size px, fall s, delay s, where it rests without motion (top %). */
const FLAKES: readonly (readonly [number, number, number, number, number])[] = [
  [4, 50, 22, -3, 12],
  [12, 34, 17, -11, 64],
  [20, 66, 26, -19, 38],
  [29, 42, 19, -6, 84],
  [37, 58, 24, -14, 20],
  [45, 32, 16, -2, 56],
  [53, 72, 28, -22, 74],
  [61, 40, 18, -9, 8],
  [69, 56, 23, -16, 46],
  [77, 38, 20, -4, 90],
  [85, 62, 27, -12, 28],
  [93, 44, 21, -18, 66],
  [33, 30, 15, -8, 4],
  [72, 48, 25, -1, 18],
];

function Crystal({ size }: { size: number }) {
  const arm = (
    <>
      <path d="M0 0 V-44" />
      <path d="M0 -18 L-10 -28 M0 -18 L10 -28" />
      <path d="M0 -31 L-7 -38 M0 -31 L7 -38" />
    </>
  );
  const arms = [0, 60, 120, 180, 240, 300].map((angle) => (
    <g key={angle} transform={`rotate(${angle})`}>
      {arm}
    </g>
  ));
  return (
    <svg
      className="snow-spin block"
      width={size}
      height={size}
      viewBox="-50 -50 100 100"
      fill="none"
      strokeLinecap="round"
    >
      <g stroke="#ffffff" strokeWidth="9">
        {arms}
      </g>
      <g stroke="#7dd3fc" strokeWidth="4.5">
        {arms}
      </g>
    </svg>
  );
}

export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      data-testid="snowfall"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {FLAKES.map(([left, size, fall, delay, rest], index) => (
        <span
          key={index}
          className="snow-flake"
          style={
            {
              left: `${left}%`,
              animationDuration: `${fall}s`,
              animationDelay: `${delay}s`,
              '--snow-rest': `${rest}%`,
              '--snow-spin': `${fall * 1.6}s`,
              '--snow-sway': `${4 + (index % 4)}s`,
            } as CSSProperties
          }
        >
          <span className="snow-sway block">
            <Crystal size={size} />
          </span>
        </span>
      ))}
    </div>
  );
}
