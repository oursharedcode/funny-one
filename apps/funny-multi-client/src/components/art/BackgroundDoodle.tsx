// SPDX-License-Identifier: AGPL-3.0-only

// A fixed, full-screen layer of hand-drawn squiggles — subtle notebook
// texture behind every screen. Static by spec §8 ("Do not animate the
// background").
//
// B-33b (owner's picks 2026-12-09, "DEV 1, GIS 2"; design §8.6): a
// professional pack wears its own instead, the same faint lines on the same
// cream, but pictures of the trade — `public/backgrounds/<pack>.svg`: dev's a
// phone screen of scattered pictures, gis's a wallpaper of small ones. Each
// is a seamless tile, repeated at the size it was drawn, so a phone shows one
// tile, as the owner picked it, and a wide screen more tiles rather than one
// blown up (which would push the dev pack's AI bugs off a laptop's screen).
// A file, not markup here, so the script every room loads stays as it was;
// the service worker precaches it with the app's other pictures
// (`globPatterns`, vite.config.ts), so it shows offline.

import type { CSSProperties } from 'react';
import type { ProPackId } from '@funny/shared';
import { withBase } from '../../basePath';

/** Each pack's tile size: the file's own width and height, in CSS pixels. */
export const PACK_BACKGROUNDS: Record<ProPackId, { width: number; height: number }> = {
  dev: { width: 400, height: 800 },
  gis: { width: 400, height: 720 },
};

interface Props {
  /** The professional pack whose background shows, or null for the squiggles. */
  pack?: ProPackId | null;
}

export default function BackgroundDoodle({ pack = null }: Props) {
  if (pack) {
    const { width, height } = PACK_BACKGROUNDS[pack];
    const style: CSSProperties = {
      backgroundImage: `url("${withBase(`backgrounds/${pack}.svg`)}")`,
      backgroundSize: `${width}px ${height}px`,
      backgroundRepeat: 'repeat',
      backgroundPosition: 'center top',
    };
    return (
      <div
        aria-hidden="true"
        data-background={pack}
        className="pointer-events-none fixed inset-0"
        style={style}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      data-background="doodle"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 400 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g
          stroke="#1f2937"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.1"
        >
          <path d="M28 78 q14 -22 28 0 t28 0 t28 0" />
          <path d="M312 132 q12 20 24 0 t24 0" />
          <path d="M52 372 q18 -24 36 0 t36 0" />
          <path d="M286 520 q14 22 28 0 t28 0" />
          <path d="M40 250 q16 18 32 0" />
          <path d="M260 690 q15 -20 30 0 t30 0" />
          <path d="M338 632 a20 20 0 1 1 -12 -17 a12 12 0 1 1 -7 11 a5 5 0 1 1 -3 -6" />
          <path d="M74 596 l7 15 l16 1 l-12 11 l4 16 l-15 -9 l-15 9 l4 -16 l-12 -11 l16 -1 z" />
          <circle cx="206" cy="208" r="7" />
          <circle cx="150" cy="724" r="9" />
          <circle cx="356" cy="372" r="6" />
        </g>
      </svg>
    </div>
  );
}
