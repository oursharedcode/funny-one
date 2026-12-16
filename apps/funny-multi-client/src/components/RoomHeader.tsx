// SPDX-License-Identifier: AGPL-3.0-only

// B-43 (Step 156, owner request 2026-12-16): the player's own name, in view on
// every room screen all the time (D3 A: a fixed chip at the top-left), and on
// the host's screen the players who dropped out of the game under way (D4 A,
// the server's `room:dropped`): a lost connection at once, the bot that plays
// the seat once the wait runs out, and no line once they are back.
//
// It is fixed, so a long screen scrolls under it. While it covers the top of
// the screens' column it says how far down it reaches (`--room-top`), and each
// room screen starts below that (index.css, `.room-top`). The timer's bar
// starts after the chip (`--name-chip-end`, TimerBar), so its walking mascot
// never covers the name. Physical left in a right-to-left language too, as
// Home's ♥ is physical right: each line keeps to the left of the header by its
// right margin (no flex `items-start`, which a right-to-left page turns right).

import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { DroppedPlayer } from '@funny/shared';

/** The room screens' column: `max-w-md`, and `p-6` inside it. */
const COLUMN_PX = 448;
const COLUMN_PAD_PX = 24;
/** The timer's mascot is 32 px wide, centred on the bar's end: half of it, and a gap. */
const MASCOT_CLEARANCE_PX = 20;

interface Props {
  nickname: string;
  /** The host's list; empty on every other phone. */
  dropped: readonly DroppedPlayer[];
}

export default function RoomHeader({ nickname, dropped }: Props) {
  const { t } = useTranslation();
  const header = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const root = document.documentElement.style;
    const measure = (): void => {
      const box = header.current?.getBoundingClientRect();
      const name = chip.current?.getBoundingClientRect();
      if (!box || !name) return;
      const width = window.innerWidth;
      const contentLeft = (width - Math.min(width, COLUMN_PX)) / 2 + COLUMN_PAD_PX;
      root.setProperty(
        '--room-top',
        box.right > contentLeft ? `${Math.ceil(box.bottom)}px` : '0px',
      );
      root.setProperty('--name-chip-end', `${Math.ceil(name.right) + MASCOT_CLEARANCE_PX}px`);
    };
    measure();
    window.addEventListener('resize', measure);
    // Absent in jsdom; every browser the game supports has it.
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    for (const node of [header.current, chip.current]) if (node) observer?.observe(node);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
      root.removeProperty('--room-top');
      root.removeProperty('--name-chip-end');
    };
  }, []);

  return (
    <div
      ref={header}
      data-testid="room-header"
      className="pointer-events-none fixed left-2 top-2 z-30"
    >
      <p
        ref={chip}
        data-testid="name-chip"
        className="mr-auto w-fit max-w-[45vw] truncate rounded-full border-2 border-pink-400 bg-white/95 px-3 py-0.5 text-sm font-semibold text-gray-800 shadow"
      >
        <span aria-hidden="true">👤 </span>
        <bdi>{nickname}</bdi>
      </p>
      {/* Always there, so a screen reader hears each line as it comes. */}
      <div aria-live="polite">
        {dropped.length > 0 && (
          <ul data-testid="dropped-list" className="mt-1 space-y-1">
            {dropped.map((player) => (
              <li
                key={player.id}
                data-state={player.state}
                className={`mr-auto w-fit max-w-[min(70vw,20rem)] rounded-xl border px-2.5 py-0.5 text-xs font-semibold leading-snug shadow ${
                  player.state === 'away'
                    ? 'border-amber-400 bg-amber-50 text-amber-900'
                    : 'border-gray-300 bg-gray-50 text-gray-700'
                }`}
              >
                <span aria-hidden="true">{player.state === 'away' ? '⚠️ ' : '🤖 '}</span>
                {t(player.state === 'away' ? 'playerLost.away' : 'playerLost.bot', {
                  nickname: player.nickname,
                })}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
