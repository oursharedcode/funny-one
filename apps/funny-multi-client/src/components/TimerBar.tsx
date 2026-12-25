// SPDX-License-Identifier: AGPL-3.0-only

// Copied verbatim from SRC/client/src/components/TimerBar.tsx. Carried at
// T-3.3 rather than T-3.4 (which lists it) because RoundScreen is what puts a
// 60 s deadline on screen; WaitingScreen has no timer of its own.
//
// B-43 (Step 156): the bar starts after the player's name chip (RoomHeader's
// `--name-chip-end`), so the mascot, walking left as time runs out, stops
// short of the name instead of covering it.
//
// Step 166: `dir="ltr"`, so in a right-to-left page the fill keeps to the left
// as well, and its end stays under the mascot, which is placed by `left`.

import { useEffect, useState } from 'react';
import TimerCharacter from './art/TimerCharacter';

interface Props {
  deadline: number;
  duration: number;
}

export default function TimerBar({ deadline, duration }: Props) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, []);

  const remaining = Math.max(0, deadline - now);
  const pct = Math.max(0, Math.min(100, (remaining / duration) * 100));
  // Spec §8: green -> amber (last 20s) -> red (last 10s).
  const color =
    remaining < 10_000 ? 'bg-red-500' : remaining < 20_000 ? 'bg-amber-500' : 'bg-emerald-500';
  // Spec §8 / DESIGN_SYSTEM §6: timer character panics in the final 10s.
  const panicking = remaining > 0 && remaining < 10_000;

  return (
    <div
      dir="ltr"
      data-testid="timer-bar"
      className="fixed top-0 right-0 h-2 bg-amber-200 z-10"
      style={{ left: 'var(--name-chip-end, 0px)' }}
    >
      <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      <div
        className={`absolute top-2 -translate-x-1/2 ${panicking ? 'timer-panic' : ''}`}
        style={{ left: `${pct}%` }}
      >
        <TimerCharacter className="h-8 w-8" />
      </div>
    </div>
  );
}
