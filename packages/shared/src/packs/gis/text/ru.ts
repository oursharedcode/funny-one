// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Russian display texts (B-36), drafted by the agent
// for Step 145 from the owner's English (en.ts) and read by the owner before
// the deploy (decision F2 A; "ok tested", 2026-12-09), so not on B-3's pile;
// free to change, as no display text is part of a cache key.
//
// The trade's own words, not a word-for-word translation (decision F3 A):
// геодезист, землемер, кадастровый инженер, ГИС-аналитик, реечник (the one
// holding the staff), дешифровщик снимков, тригопункт, датум, межевой план.
// The Australian settings stay (Голубые горы, Сиднейская гавань, аутбэк,
// Новый Южный Уэльс, GDA94 → GDA2020); the sausage sizzle is a sausage in a
// roll. Two kinds of «геодезист» in slot 0: the sunburnt one in the field and
// the scientist hugging the potato-shaped globe the picture draws.
//
// Authored against the base Russian template and its rules, which
// pools/text/ru.ts sets out: slot 0 nominative, slot 1 instrumental with
// «с/со» inline (enforced), slot 3 read before slot 2, slot 4 plural past,
// slot 6 a clause of at least three words (enforced). **Slots 0–4 carry no
// comma and no word polishRussianProse puts a comma before** (enforced): a
// participle goes before its noun («с держащим рейку с семи утра реечником»).
// Lowercase except proper nouns and acronyms — capitals come from
// polishRussianProse.

import type { PoolTextMap } from '../../../pools/schema.js';

export const ru: PoolTextMap = {
  // ── 0 · who — nominative ─────────────────────────────────────────────────
  'who.gis-cartographer': 'картограф-перфекционист',
  'who.gis-surveyor': 'обгоревший на солнце геодезист',
  'who.gis-spatial-analyst': 'видящий во сне тепловые карты ГИС-аналитик',
  'who.gis-cadastral-engineer': 'педантичный кадастровый инженер',
  'who.gis-geodesist': 'учёный-геодезист с глобусом-картошкой',

  // ── 1 · withWhom — instrumental, «с/со» inline ───────────────────────────
  'with.gis-specialist': 'с ГИС-специалистом с 47 включёнными слоями',
  'with.gis-registered-official': 'с лицензированным землемером с очень официальной печатью',
  'with.gis-survey-technician': 'с держащим рейку с семи утра реечником',
  'with.gis-imagery-expert': 'с дешифровщиком снимков на максимальном зуме',
  'with.gis-kangaroo': 'с то и дело таскающим колышки кенгуру',

  // ── 2 · where — prepositional, preposition inline ────────────────────────
  'where.gis-blue-mountains': 'на краю обрыва в Голубых горах',
  'where.gis-map-archive': 'в пыльном подвале со старыми бумажными картами',
  'where.gis-outback': 'в аутбэке в 400 км от ближайшего тригопункта',
  'where.gis-harbour-ferry': 'на пароме посреди Сиднейской гавани',
  'where.gis-paddock': 'на раскисшем фермерском пастбище',

  // ── 3 · when — adverbial, read before slot 2 ─────────────────────────────
  'when.gis-datum-change': 'в день смены датума с GDA94 на GDA2020',
  'when.gis-heatwave': 'январским днём в 45-градусную жару',
  'when.gis-satellite-pass': 'во время пролёта спутника',
  'when.gis-lodgement-deadline': 'за час до дедлайна по сдаче межевого плана',
  'when.gis-lost-signal': 'в момент потери сигнала GPS',

  // ── 4 · did — plural past ────────────────────────────────────────────────
  'did.gis-measuring': 'одиннадцать раз перемерили одну и ту же границу',
  'did.gis-digitising': 'вручную оцифровали каждый эвкалипт в штате',
  'did.gis-drone': 'врезались дроном в единственное дерево на всю округу',
  'did.gis-projection': 'до заката спорили о картографических проекциях',
  'did.gis-hammering-peg': 'вбили межевой колышек точно не туда',

  // ── 5 · why — «чтобы …» and «потому что …» collect their comma at render ──
  'why.gis-centre-of-nsw': 'чтобы найти истинный центр Нового Южного Уэльса',
  'why.gis-two-millimetres': 'потому что граница съехала на два миллиметра',
  'why.gis-map-matches-ground': 'чтобы карта наконец совпала с местностью',
  'why.gis-sausage-sizzle': 'ради холодной газировки и сосиски в булке',
  'why.gis-lumpy-earth': 'чтобы доказать, что Земля бугристая',

  // ── 6 · ending — clause following «В итоге …» ────────────────────────────
  'end.gis-long-map': 'плоттер напечатал карту длиной сорок метров',
  'end.gis-house-on-boundary': 'их собственный дом оказался на участке соседа',
  'end.gis-trig-monument': 'старый тригопункт наградили медалью за выслугу лет',
  'end.gis-barbecue-photos': 'дрон вернулся с фотографиями чужого барбекю',
  'end.gis-ocean-gps': 'GPS упорно показывал середину Тихого океана',
};
