// SPDX-License-Identifier: AGPL-3.0-only

// The pack registry (DD-16, design §4.4): each pack's configuration and display
// texts, the one function that says which options a story offers, and the
// rules that bring a pack into a room (Step 117): which room is offered one,
// until when, and which of its stories are golden — or, in a game a code has
// paid for, that every story is the pack's (Step 122). B-33 added the
// professional packs, which only a link brings into a room (`proPackRoom`),
// and B-36 gave them every authored language, as the standard game has.

import { POOLS } from '../pools/options.js';
import { AUTHORED_LANGUAGES, PROSE_SLOTS } from '../pools/schema.js';
import type { AnswerOption, AuthoredLanguage, PoolTextMap, SlotIndex } from '../pools/schema.js';
import { POOL_TEXTS } from '../pools/text/index.js';
import { CHR26_POOLS } from './chr26/options.js';
import { CHR26_TEXTS } from './chr26/text/index.js';
import { DEV_POOLS } from './dev/options.js';
import { DEV_TEXTS } from './dev/text/index.js';
import { GIS_POOLS } from './gis/options.js';
import { GIS_TEXTS } from './gis/text/index.js';
import { GOLDEN_STORIES, PACK_IDS, SEASONAL_PACK_IDS, isProPackId } from './schema.js';
import type { PackConfigOf, PackId, ProPackId, SeasonalPackId, StoryContent } from './schema.js';

/**
 * The Christmas 2026 edition's 20 languages, in B-29's order: every authored
 * language but ar, he and fa, where Christmas is not the winter festival (B-29
 * names Hanukkah for he, Yalda for fa) — a winter edition of their own later,
 * if ever.
 */
export const CHR26_LANGUAGES: readonly AuthoredLanguage[] = [
  'en',
  'de',
  'fr',
  'it',
  'es-es',
  'es-419',
  'pt-br',
  'uk',
  'ko',
  'yue',
  'id',
  'sw',
  'yo',
  'ja',
  'zh',
  'hi',
  'ta',
  'te',
  'bn',
  'ru',
];

export const PACKS: { readonly [P in PackId]: PackConfigOf<P> } = {
  chr26: {
    id: 'chr26',
    kind: 'seasonal',
    languages: CHR26_LANGUAGES,
    // A free room's ordinary story keeps every picture slot on the base pools,
    // so its picture is one the library already holds (B-29, 2026-11-05).
    sliceSlots: PROSE_SLOTS,
    pools: CHR26_POOLS,
    // FM-PACK-6 (owner decisions 2026-11-21): the free part's last day, then
    // a month more for a paid code, for Australia's Christmas-in-July parties.
    freeUntil: '2027-07-01',
    paidUntil: '2027-08-01',
    // B-29 #13 (owner decisions 2026-12-16): Christmas Day and New Year's Day.
    freeDays: ['2026-12-25', '2027-01-01'],
    prices: { payid: 'A$2.60', sponsors: 'US$2' },
  },
  // B-33 (owner decisions 2026-12-07): free, link only. Every authored
  // language since B-36 (owner decisions F1 A and F4 A, 2026-12-09), as the
  // standard game. The names are the owner's and stay English in every
  // interface language; so do the tags under Home's title (B-35, owner request
  // 2026-12-09; B-36 F5 A).
  dev: {
    id: 'dev',
    kind: 'pro',
    name: 'Dev Neuroslop Stories',
    tag: 'AI SLOP',
    languages: AUTHORED_LANGUAGES,
    pools: DEV_POOLS,
  },
  gis: {
    id: 'gis',
    kind: 'pro',
    name: 'Funny Spatial Stories',
    tag: 'SPATIAL',
    languages: AUTHORED_LANGUAGES,
    pools: GIS_POOLS,
  },
};

/**
 * The version of the refund policy a buyer reads before paying (Step 123):
 * the pay page's `pay.refunds` line in the client's catalogues. A code's
 * issue record keeps it (the receipt log's `policy`), so a later wording
 * never rewrites what an earlier buyer agreed to. Change it with the line.
 */
export const REFUND_POLICY_VERSION = '2026-11-24';

/**
 * One pack's display texts: English always — the fallback a player reads the
 * pack's words in when their own language has none (owner decision 4A) — and
 * the other languages as they are drafted.
 */
export type PackTexts = Readonly<
  { en: PoolTextMap } & Partial<Record<AuthoredLanguage, PoolTextMap>>
>;

/** Each pack's display texts, in the languages drafted so far. */
export const PACK_TEXTS: Readonly<Record<PackId, PackTexts>> = {
  chr26: CHR26_TEXTS,
  dev: DEV_TEXTS,
  gis: GIS_TEXTS,
};

/**
 * The options one slot of one story offers (DD-16, FM-PACK-4): the base pool or
 * the pack's, by the story's content. What the server checks a pick against and
 * what the round screen offers.
 */
export function optionsFor(slot: SlotIndex, content: StoryContent): readonly AnswerOption[] {
  if (content.kind === 'base') return POOLS[slot];
  if (content.kind === 'slice' && !PACKS[content.pack].sliceSlots.includes(slot)) {
    return POOLS[slot];
  }
  return PACKS[content.pack].pools[slot];
}

/** A base story's content, the one every room without a pack plays. */
export const BASE_CONTENT: StoryContent = { kind: 'base' };

/**
 * A golden story (FM-PACK-4): a free game's one sample of the whole pack, its
 * ending drawn. A paid game's stories have the same options but are
 * not golden (Step 122): nothing in them asks to be unlocked.
 */
export function isGolden(content: StoryContent): boolean {
  return content.kind === 'full';
}

/**
 * A seasonal pack's story — the slice, a golden one or a paid one — as against
 * a base story or a professional pack's (B-33): what names the edition on a
 * game's video and counts as a Christmas game.
 */
export function isSeasonalContent(content: StoryContent): boolean {
  return content.kind === 'slice' || content.kind === 'full' || content.kind === 'paid';
}

/** A story whose ending is drawn as an aftermath: a golden, a paid or a professional one. */
export function drawsEnding(content: StoryContent): boolean {
  return content.kind === 'full' || content.kind === 'paid' || content.kind === 'pro';
}

/** Every story of a game a code has paid for (Step 122): the whole pack. */
export function paidGameContents(pack: SeasonalPackId, storyCount: number): StoryContent[] {
  return Array.from({ length: storyCount }, (): StoryContent => ({ kind: 'paid', pack }));
}

/** Every story of a game in a professional pack's room (B-33): the whole pack. */
export function proGameContents(pack: ProPackId, storyCount: number): StoryContent[] {
  return Array.from({ length: storyCount }, (): StoryContent => ({ kind: 'pro', pack }));
}

/**
 * The professional pack a room made from `?pack=<id>` plays, or null (B-33,
 * owner decisions 2026-12-07): the link's pack when it names one and the room
 * is in a language the pack has — every authored language since B-36, so the
 * room's language no longer turns it off. A seasonal pack's name is no link.
 */
export function proPackRoom(link: unknown, language: AuthoredLanguage): ProPackId | null {
  return isProPackId(link) && packHasLanguage(link, language) ? link : null;
}

// ---------------------------------------------------------------------------
// Dates (FM-PACK-6)
// ---------------------------------------------------------------------------

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The moment a last day `YYYY-MM-DD` ends everywhere on Earth: noon UTC the next
 * day. The last time zone, UTC−12, ends its day then, so a day honoured until
 * this moment is honoured through the whole of it wherever the player is.
 */
export function cutoffOf(lastDay: string): number {
  const start = Date.parse(`${lastDay}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(lastDay) || Number.isNaN(start)) {
    throw new Error(`not a last day: ${lastDay}`);
  }
  return start + DAY_MS + DAY_MS / 2;
}

/** True while a pack's free part is on: the slice and the golden stories. */
export function isPackFree(id: SeasonalPackId, now: number): boolean {
  return now < cutoffOf(PACKS[id].freeUntil);
}

/** A free day's window: the 24 hours of the day plus the 26 between UTC+14 and UTC−12. */
const FREE_DAY_MS = 50 * 60 * 60 * 1000;

/**
 * True while one of `days` (`YYYY-MM-DD`) is on somewhere on Earth (B-29 #13,
 * owner decision D1 A, 2026-12-16): from its midnight in UTC+14, 10:00 UTC the
 * day before, to its end in UTC−12, `cutoffOf`'s noon UTC the day after — 50
 * hours, so nobody's holiday ends early, whatever their time zone.
 */
export function isFreeDay(days: readonly string[], now: number): boolean {
  return days.some((day) => {
    const end = cutoffOf(day);
    return now >= end - FREE_DAY_MS && now < end;
  });
}

/**
 * A list of free days as an operator writes it (`PACK_FREE_DAYS`, Step 155):
 * `YYYY-MM-DD` entries split by commas or spaces, or `off` for none. Null
 * when anything in it is not a real day, so a typo is refused, not ignored.
 */
export function parseFreeDays(text: string): string[] | null {
  const trimmed = text.trim();
  if (trimmed === 'off') return [];
  const days = trimmed.split(/[\s,]+/u).filter((day) => day !== '');
  for (const day of days) {
    try {
      cutoffOf(day);
    } catch {
      return null;
    }
    // Date.parse takes 2026-02-30 as 2 March; a free day must be one as written.
    if (new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10) !== day) return null;
  }
  return days;
}

/** True while a pack's paid codes work (FM-PACK-6): a month past the free part for chr26. */
export function isPackPaid(id: SeasonalPackId, now: number): boolean {
  return now < cutoffOf(PACKS[id].paidUntil);
}

/**
 * True when a room in `language` can play pack `id`: the pack names the
 * language and has its texts in it (see `packForRoom`). A paid code opens its
 * pack only in such a room.
 */
export function packHasLanguage(id: PackId, language: AuthoredLanguage): boolean {
  return PACKS[id].languages.includes(language) && PACK_TEXTS[id][language] !== undefined;
}

/**
 * The pack a new room in `language` is offered, or null (FM-PACK-5/6, owner
 * decisions 3A and 4A, 2026-11-21): the first pack that names the language,
 * has its texts in it and is still free. The room's language alone decides; a
 * player of another language in a multi-language room reads the pack's words
 * in English where their own has none (`optionTexts`).
 *
 * A language the pack names but whose texts are not drafted yet is not offered
 * it: its room would read the pack's words in English, which the owner chose
 * for players of a language outside the pack only (ar, he and fa for chr26).
 * Since Step 118 chr26 has all 20 of its languages, so the check guards the
 * next pack.
 */
export function packForRoom(language: AuthoredLanguage, now: number): SeasonalPackId | null {
  for (const id of SEASONAL_PACK_IDS) {
    if (!packHasLanguage(id, language)) continue;
    if (!isPackFree(id, now)) continue;
    return id;
  }
  return null;
}

/**
 * The stories of a free game with a pack (FM-PACK-4, owner decision 1C, one
 * since 2026-11-25): `GOLDEN_STORIES` golden stories at random, `full`, the
 * rest the `slice`.
 *
 * A partial Fisher–Yates over the story indices, so it ends whatever `random`
 * returns — a stubbed one included.
 */
export function freeGameContents(
  pack: SeasonalPackId,
  storyCount: number,
  random: () => number = Math.random,
): StoryContent[] {
  const order = Array.from({ length: storyCount }, (_, i) => i);
  const golden = Math.min(GOLDEN_STORIES, storyCount);
  for (let i = 0; i < golden; i++) {
    const j = i + Math.min(Math.floor(random() * (storyCount - i)), storyCount - i - 1);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const goldenSet = new Set(order.slice(0, golden));
  return Array.from({ length: storyCount }, (_, i): StoryContent => ({
    kind: goldenSet.has(i) ? 'full' : 'slice',
    pack,
  }));
}

/**
 * The stories of a free game started on a free day (B-29 #13, Step 155): the
 * whole pack in every story, each one golden — each a free sample, its ending
 * drawn, its downloads naming the edition and leading to its page — and not
 * `paid`, whose footer thanks a buyer there is none of.
 */
export function freeDayContents(pack: SeasonalPackId, storyCount: number): StoryContent[] {
  return Array.from({ length: storyCount }, (): StoryContent => ({ kind: 'full', pack }));
}

// ---------------------------------------------------------------------------
// Display texts
// ---------------------------------------------------------------------------

const TEXTS_BY_LANGUAGE = new Map<AuthoredLanguage, PoolTextMap>();

/**
 * Every option's display text in `language`, by id: the base pools' and every
 * pack's, a pack's in English where `language` has none of its own (owner
 * decision 4A, 2026-11-21). The one lookup the server's reveal and the
 * client's round screen and story re-rendering share, so a pack id resolves
 * the same on both sides of the wire (DD-2). Built once per language.
 */
export function optionTexts(language: AuthoredLanguage): PoolTextMap {
  let texts = TEXTS_BY_LANGUAGE.get(language);
  if (!texts) {
    const merged: Record<string, string> = { ...POOL_TEXTS[language] };
    for (const id of PACK_IDS) {
      Object.assign(merged, PACK_TEXTS[id][language] ?? PACK_TEXTS[id].en);
    }
    texts = merged;
    TEXTS_BY_LANGUAGE.set(language, texts);
  }
  return texts;
}
