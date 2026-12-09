// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Ukrainian display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-uk-review — machine-translated stub awaiting native Ukrainian review per CONTRIBUTING.md.
//
// Authored against the base Ukrainian template and its per-slot rules, which
// pools/text/uk.ts sets out: "{0} {1} {3} {2} {4} {5}. Зрештою {6}." — slot 1
// instrumental with «з/із/зі» inline, slot 4 plural past, slots 0–4 never
// leaving a clause open (the template joins them with spaces alone, so no
// comma and no «що …» or «який …»), slot 6 a clause of at least three words.
// All four are enforced by packs.test.ts. No slot-0 text carries a «з …»
// phrase, which would blur into slot 1's companion.
//
// For the native reviewer: surveyors' words — геодезист for the field
// surveyor and «вчений-геодезист» for the scientist, кадастровий інженер,
// реєчник (the staff man, from «рейка»), сертифікований землевпорядник «при
// печатці», космознімки, шари, оцифрувати, межа, кілок, місцевість,
// тригопункт for the trig, «перехід» for the datum change (as of Ukraine's
// own switch to УСК-2000), a medal «за вислугу років». The geodesist hugs his
// «Земля-картопля», as the picture draws. Australian names as Ukrainian
// writes them: Блакитні гори, аутбек, Сіднейська гавань, Новий Південний
// Уельс; the GDA codes stay Latin. Unsure: «пасовище» for the paddock, and
// «карти» or «мапи» (kept «карти», the trade's usual word).

import type { PoolTextMap } from '../../../pools/schema.js';

export const uk: PoolTextMap = {
  // ── 0 · who — nominative ─────────────────────────────────────────────────
  'who.gis-cartographer': 'картограф-перфекціоніст',
  'who.gis-surveyor': 'обгорілий на сонці геодезист',
  'who.gis-spatial-analyst': 'аналітик просторових даних у полоні теплових карт',
  'who.gis-cadastral-engineer': 'педантичний кадастровий інженер',
  'who.gis-geodesist': 'вчений-геодезист і його Земля-картопля',

  // ── 1 · withWhom — instrumental, «з/із/зі» inline ────────────────────────
  'with.gis-specialist': 'з ГІС-фахівцем і 47 увімкненими шарами',
  'with.gis-registered-official': 'із сертифікованим землевпорядником при дуже офіційній печатці',
  'with.gis-survey-technician': 'з реєчником на посту від сьомої ранку',
  'with.gis-imagery-expert': 'з фахівцем із космознімків на максимальному зумі',
  'with.gis-kangaroo': 'з кенгуру-крадієм геодезичних кілочків',

  // ── 2 · where — locative, preposition inline ─────────────────────────────
  'where.gis-blue-mountains': 'на краю скелі в Блакитних горах',
  'where.gis-map-archive': 'у запиленому підвалі зі старими паперовими картами',
  'where.gis-outback': 'в аутбеку за 400 км від найближчого тригопункту',
  'where.gis-harbour-ferry': 'на поромі через Сіднейську гавань',
  'where.gis-paddock': 'на фермерському пасовищі по коліна в багнюці',

  // ── 3 · when — adverbial ─────────────────────────────────────────────────
  'when.gis-datum-change': 'у день переходу з GDA94 на GDA2020',
  'when.gis-heatwave': 'у 45-градусну спеку січневого пообіддя',
  'when.gis-satellite-pass': 'під час прольоту супутника',
  'when.gis-lodgement-deadline': 'за годину до дедлайну здачі плану',
  'when.gis-lost-signal': 'саме в момент втрати сигналу GPS',

  // ── 4 · did — plural past ────────────────────────────────────────────────
  'did.gis-measuring': 'одинадцять разів переміряли ту саму межу',
  'did.gis-digitising': 'вручну оцифрували кожен евкаліпт у штаті',
  'did.gis-drone': 'загнали дрон у єдине дерево на кілометри довкола',
  'did.gis-projection': 'сперечалися про картографічні проєкції до заходу сонця',
  'did.gis-hammering-peg': 'забили межовий кілок точнісінько не туди',

  // ── 5 · why ──────────────────────────────────────────────────────────────
  'why.gis-centre-of-nsw': 'щоб знайти справжній центр Нового Південного Уельсу',
  'why.gis-two-millimetres': 'бо межа не сходилася на два міліметри',
  'why.gis-map-matches-ground': 'щоб карта нарешті збіглася з місцевістю',
  'why.gis-sausage-sizzle': 'заради холодного напою та ковбаски з гриля',
  'why.gis-lumpy-earth': 'щоб довести, що Земля горбата',

  // ── 6 · ending — clause following «Зрештою …» ────────────────────────────
  'end.gis-long-map': 'плотер надрукував карту завдовжки сорок метрів',
  'end.gis-house-on-boundary': 'виявилося, що їхній будинок стоїть на сусідській землі',
  'end.gis-trig-monument': 'старий тригопункт отримав медаль за вислугу років',
  'end.gis-barbecue-photos': 'дрон повернувся зі знімками чийогось барбекю',
  'end.gis-ocean-gps': 'GPS уперто наполягав, що вони посеред Тихого океану',
};
