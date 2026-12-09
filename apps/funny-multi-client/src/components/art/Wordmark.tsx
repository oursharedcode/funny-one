// SPDX-License-Identifier: AGPL-3.0-only

import { motion } from 'framer-motion';
import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { goofy } from '../../styles/motion';
import type { ProPackId } from '@funny/shared';

// The wordmark — Fredoka in brand pink, slightly tilted, bounces in on mount
// (DESIGN_SYSTEM §5). The text is per-language via the home.title i18n key:
// "Funny Multi" in English, «Чепуха 37» in Russian.
//
// A long title wraps onto balanced, centred lines. A single word wider than
// the column (Tamil «வேடிக்கையான» is ~440 px at 48 px) can't wrap, so the font
// shrinks until the title fits the column, never below MIN_FONT_PX (Step 74).
//
// B-35 (owner request 2026-12-09): under the title's end ("Multi"), a
// professional pack's word — "AI SLOP", "SPATIAL" — on a pink tab, tilted with
// the title, while a room made or joined on Home plays the pack. The end is
// the reading end since B-36 put the packs in every language: the right in a
// left-to-right title, the left in an Arabic, Hebrew or Persian one.

const MIN_FONT_PX = 24;

// Shrinks the element's font until it is no wider than its parent's content
// box. Runs again when the text changes, when the parent's width changes, and
// once the web fonts have loaded (a fallback font measures differently).
function useFitToColumn<T extends HTMLElement>(text: string) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const column = el?.parentElement;
    if (!el || !column) return;
    let lastRoom = -1;
    const fit = (force: boolean) => {
      const style = getComputedStyle(column);
      const room =
        column.clientWidth -
        (parseFloat(style.paddingLeft) || 0) -
        (parseFloat(style.paddingRight) || 0);
      if (!force && room === lastRoom) return; // a height change only
      lastRoom = room;
      el.style.fontSize = '';
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > room && size > MIN_FONT_PX) {
        size = Math.max(
          MIN_FONT_PX,
          Math.min(size - 1, Math.floor((size * room) / el.scrollWidth)),
        );
        el.style.fontSize = `${size}px`;
      }
    };
    fit(true);
    let live = true;
    void document.fonts?.ready.then(() => {
      if (live) fit(true);
    });
    // jsdom has no ResizeObserver.
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => fit(false));
    observer?.observe(column);
    return () => {
      live = false;
      observer?.disconnect();
    };
  }, [text]);
  return ref;
}

interface Props {
  className?: string;
  /** B-35: a professional pack's word under the title, and which pack's it is. */
  tag?: { pack: ProPackId; text: string } | null;
}

export default function Wordmark({ className = '', tag = null }: Props) {
  const { t } = useTranslation();
  const title = t('home.title');
  const ref = useFitToColumn<HTMLHeadingElement>(title);
  return (
    <motion.h1
      ref={ref}
      className={`font-display font-bold text-5xl md:text-6xl text-pink-500 text-center text-balance ${className}`}
      initial={{ scale: 0.3, rotate: -14, opacity: 0 }}
      animate={{ scale: 1, rotate: -4, opacity: 1 }}
      transition={goofy}
    >
      {title}
      {/* A space, so that the heading reads "Funny Multi SPATIAL"; the tab
          below is a line of its own, ending where the title ends. */}
      {tag && ' '}
      {tag && (
        <span className="mt-1 block text-end" data-pro-pack={tag.pack}>
          <span className="inline-block rounded-full bg-pink-500 px-3 py-0.5 text-xl tracking-[0.18em] text-white md:text-2xl">
            {tag.text}
          </span>
        </span>
      )}
    </motion.h1>
  );
}
