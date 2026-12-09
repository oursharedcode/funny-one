// SPDX-License-Identifier: AGPL-3.0-only

// B-38 (owner decisions 2026-12-10): the professional packs' two buttons on
// the landing page, beside the Christmas one under the header and above the
// footer, on every page in every language — the packs are in all 23 since
// B-36 — and all year: they stay when the Christmas buttons go.
//
//  - `play`: the button's label, `{name}` the pack's word, which stays
//    English in every language (G1 A, the owner's words "GIS" and "AI Slop";
//    B-36's F5 A keeps the packs' names English too).
//  - `free`: the small tag on each button's corner (the owner's "FREE").
//
// English is the owner's. Russian is the agent's, for the owner to read. The
// other twenty-one are machine drafts, needs-review, on B-3's pile like the
// rest of the page (strings.ts); their "free" is the word each language's
// "Free and open source" (`ghTitle`) already uses.

import type { Language, ProPackId } from '@funny/shared';

export interface ProStrings {
  /** "Play {name} stories": `{name}` is replaced by the pack's English word. */
  play: string;
  free: string;
}

/** Each pack's word on its button, the same in every language (G1 A). */
export const PRO_BUTTON_NAMES: Readonly<Record<ProPackId, string>> = {
  gis: 'GIS',
  dev: 'AI Slop',
};

/** The buttons' order on the page: GIS first, as the owner drew it. */
export const PRO_BUTTON_ORDER: readonly ProPackId[] = ['gis', 'dev'];

export const PRO_STRINGS: Readonly<Record<Language, ProStrings>> = {
  en: { play: 'Play {name} stories', free: 'FREE' },
  ru: { play: 'Играть в истории {name}', free: 'БЕСПЛАТНО' },
  fr: { play: 'Jouer aux histoires {name}', free: 'GRATUIT' },
  de: { play: '{name}-Geschichten spielen', free: 'KOSTENLOS' },
  id: { play: 'Main cerita {name}', free: 'GRATIS' },
  it: { play: 'Gioca alle storie {name}', free: 'GRATIS' },
  zh: { play: '玩 {name} 故事', free: '免费' },
  yue: { play: '玩 {name} 故事', free: '免費' },
  ja: { play: '{name} ストーリーで遊ぶ', free: '無料' },
  ko: { play: '{name} 이야기 플레이', free: '무료' },
  'pt-br': { play: 'Jogar histórias de {name}', free: 'GRÁTIS' },
  'es-419': { play: 'Jugar historias de {name}', free: 'GRATIS' },
  'es-es': { play: 'Jugar a historias de {name}', free: 'GRATIS' },
  uk: { play: 'Грати в історії {name}', free: 'БЕЗКОШТОВНО' },
  he: { play: 'לשחק בסיפורי {name}', free: 'חינם' },
  fa: { play: 'بازی با قصه‌های {name}', free: 'رایگان' },
  ta: { play: '{name} கதைகளை விளையாடு', free: 'இலவசம்' },
  hi: { play: '{name} कहानियाँ खेलें', free: 'मुफ़्त' },
  te: { play: '{name} కథలు ఆడండి', free: 'ఉచితం' },
  bn: { play: '{name} গল্প খেলো', free: 'ফ্রি' },
  ar: { play: 'العبوا حكايات {name}', free: 'مجانًا' },
  sw: { play: 'Cheza hadithi za {name}', free: 'BURE' },
  yo: { play: 'Ṣeré ìtàn {name}', free: 'Ọ̀FẸ́' },
};

/** One button's label in one language. */
export function proLabel(code: Language, pack: ProPackId): string {
  return PRO_STRINGS[code].play.replace('{name}', PRO_BUTTON_NAMES[pack]);
}
