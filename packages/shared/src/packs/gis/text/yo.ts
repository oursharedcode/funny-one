// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Yoruba display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-yo-review — machine-translated stub awaiting native Yoruba review per CONTRIBUTING.md.
//
// Authored against the base Yoruba template and its per-slot rules, which
// pools/text/yo.ts sets out: "{3}, {0} àti {1} wà {2}. Wọ́n {4} {5}.
// Níkẹyìn, {6}." — slot 3 opens the story, slot 2 with its own locative, slot
// 4 a bare verb phrase after «Wọ́n», slot 5 opening with láti / nítorí / kí,
// slot 6 a full clause. Every tone is marked, and every text is NFC: a toned
// ẹ or ọ is the precomposed dot-below letter plus a combining U+0301 or
// U+0300, so U+0323 never appears, and «ń» «ǹ» are precomposed. Numbers are
// words (mẹ́tàdínláàádọ́ta, irínwó, ogójì), as in the base pools; the datums
// keep their names. No lead ends on a bare noun that the template's «àti»
// would seem to extend: each closes on a verb or adverb («tí nǹkankan kì í tẹ́
// lọ́rùn», «tó ń lá máàpù ooru lálàá»). The geodesist's «… ni ayé àti …» is
// the exception, as the English has the same ring ("a potato and a kangaroo").
//
// For the native reviewer: the surveying words are Yoruba where Yoruba has
// them — awọnlẹ̀ (the land surveyor), ayàwòrán máàpù, ààlà ilẹ̀ (boundary),
// èèkàn (peg), ọ̀pá ìwọ̀n (the levelling staff), òpó ìwọ̀n (the trig pillar),
// ìpìlẹ̀ ìwọ̀n (the datum), ìpele (GIS layers), àwòrán ìwọ̀n (the survey plan
// lodged), ọ̀nà ìyàwòrán máàpù (map projection) — and loans where they are
// not (GIS, GPS, máàpù, sátẹ́láìtì, dírónù, mílímítà, kìlómítà, sọ́séèjì). The
// geodesist is an «onímọ̀ ìrísí ayé», a scholar of the Earth's shape, which is
// what geodesy is. The Australian places keep their names (Blue Mountains,
// New South Wales, Èbúté Sydney, Òkun Pàsífíìkì); the outback is «aginjù»;
// January is «oṣù Ṣẹ́rẹ́», still the hot month there; the sausage sizzle is a
// cold drink and a hot sausage. Unsure: «yúkálíptọ́sì» for the gum tree (no
// Yoruba name known), «kàǹgárù», «ọ̀dùnkún» (sweet or Irish potato — either
// is lumpy), and «ẹ̀rọ ìtẹ̀wé ńlá» for the plotter.

import type { PoolTextMap } from '../../../pools/schema.js';

export const yo: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': 'ayàwòrán máàpù kan tí nǹkankan kì í tẹ́ lọ́rùn',
  'who.gis-surveyor': 'awọnlẹ̀ kan tí oòrùn ti jó lára',
  'who.gis-spatial-analyst': 'olùtúpalẹ̀ dátà ilẹ̀ kan tó ń lá máàpù ooru lálàá',
  'who.gis-cadastral-engineer': 'onímọ̀ ẹ̀rọ ààlà ilẹ̀ kan tí kínníkínní kì í bọ́ lọ́wọ́ rẹ̀',
  'who.gis-geodesist': 'onímọ̀ ìrísí ayé kan tó mọ̀ pé ọ̀dùnkún ni ayé',

  // ── 1 · withWhom — the template supplies «àti» ───────────────────────────
  'with.gis-specialist': 'akọ́ṣẹ́mọṣẹ́ GIS kan tó tan ìpele mẹ́tàdínláàádọ́ta',
  'with.gis-registered-official': 'awọnlẹ̀ oníwèé àṣẹ kan tó ní òǹtẹ̀ ìjọba ràbàtà',
  'with.gis-survey-technician': 'ọmọ iṣẹ́ kan tó ti di ọ̀pá ìwọ̀n mú láti aago méje àárọ̀',
  'with.gis-imagery-expert': 'ògbóǹtarìgì sátẹ́láìtì kan tó mú kí àwòrán tóbi jù',
  'with.gis-kangaroo': 'kàǹgárù kan tí kò yé jí èèkàn àwọn awọnlẹ̀',

  // ── 2 · where — its own locative ─────────────────────────────────────────
  'where.gis-blue-mountains': 'lórí bèbè àpáta kan ní Blue Mountains',
  'where.gis-map-archive': 'nínú yàrá abẹ́lẹ̀ eléruku kan tó kún fún máàpù ìwé àtijọ́',
  'where.gis-outback': 'nínú aginjù, irínwó kìlómítà sí òpó ìwọ̀n tó súnmọ́ jù',
  'where.gis-harbour-ferry': 'lórí ọkọ̀ ojú omi kan tó ń sọdá Èbúté Sydney',
  'where.gis-paddock': 'nínú pápá àgbẹ̀ kan tí ẹrẹ̀ ti bò pátápátá',

  // ── 3 · when — opens the story ───────────────────────────────────────────
  'when.gis-datum-change': 'ní ọjọ́ tí ìpìlẹ̀ ìwọ̀n yí padà láti GDA94 sí GDA2020',
  'when.gis-heatwave': 'ní ọ̀sán kan ní oṣù Ṣẹ́rẹ́ tí ooru dé ìwọ̀n márùndínláàádọ́ta',
  'when.gis-satellite-pass': 'nígbà tí sátẹ́láìtì kan ń kọjá lókè',
  'when.gis-lodgement-deadline': 'ní wákàtí kan kí àsìkò ìfisílẹ̀ àwòrán ìwọ̀n tó tán',
  'when.gis-lost-signal': 'gẹ́rẹ́ tí GPS pàdánù àmì sátẹ́láìtì',

  // ── 4 · did — bare verb phrase after «Wọ́n» ──────────────────────────────
  'did.gis-measuring': 'wọn ààlà kan náà lẹ́ẹ̀mọ́kànlá',
  'did.gis-digitising': 'fọwọ́ ya gbogbo igi yúkálíptọ́sì ìpínlẹ̀ náà sórí máàpù',
  'did.gis-drone': 'fi dírónù kọlu igi kan ṣoṣo tó wà ní gbogbo agbègbè náà',
  'did.gis-projection': 'jiyàn lórí ọ̀nà ìyàwòrán máàpù títí oòrùn fi wọ̀',
  'did.gis-hammering-peg': 'kan èèkàn ìwọ̀n mọ́lẹ̀ gẹ́lẹ́ ní ibi tí kò yẹ',

  // ── 5 · why — opens with láti / nítorí / kí ──────────────────────────────
  'why.gis-centre-of-nsw': 'láti wá àárín gbùngbùn gidi ìpínlẹ̀ New South Wales',
  'why.gis-two-millimetres': 'nítorí pé ààlà kan yẹ̀ ní mílímítà méjì',
  'why.gis-map-matches-ground': 'kí máàpù lè bá ilẹ̀ mu lẹ́ẹ̀kan ṣoṣo',
  'why.gis-sausage-sizzle': 'nítorí ohun mímu tútù àti sọ́séèjì gbígbóná',
  'why.gis-lumpy-earth': 'láti fi hàn pé ayé kún fún kókó',

  // ── 6 · ending — full clause ─────────────────────────────────────────────
  'end.gis-long-map': 'ẹ̀rọ ìtẹ̀wé ńlá tẹ máàpù kan tó gùn tó ogójì mítà',
  'end.gis-house-on-boundary': 'ó wá hàn pé ilé tiwọn gan-an wà lórí ilẹ̀ aládùúgbò',
  'end.gis-trig-monument': 'òpó ìwọ̀n àtijọ́ gba àmì ẹ̀yẹ fún iṣẹ́ ọ̀pọ̀ ọdún',
  'end.gis-barbecue-photos': 'dírónù náà dé pẹ̀lú fọ́tò àríyá ẹran yíyan ẹnì kan',
  'end.gis-ocean-gps': 'GPS tẹnu mọ́ ọn pé àárín Òkun Pàsífíìkì ni wọ́n wà',
};
