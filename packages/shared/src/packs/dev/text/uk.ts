// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Ukrainian display texts (B-36), machine-drafted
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
// For the native reviewer: IT slang as Ukrainian teams write it — джун,
// сеньйор, тімлід, проджект-менеджер, прод, реліз, стендап, опенспейс, баг,
// пофіксити, фіча, беклог, спринт, хакатон, мітинг, вайб-кодер, техборг as
// «технічний борг»; «ШІ» for AI throughout, masculine after «штучний
// інтелект». «Нейрослоп» is the term's usual Cyrillic form online, and its
// fixer a «розгрібач», from «розгрібати легасі». The fleet manager is a
// «капітан флотилії», as the picture draws a captain; «10x-розробники» keeps
// the meme's digits. Unsure: «нейрослоп», «ШІ-слоп» or «нейросміття»;
// «мітинг» (also a street rally, kept for the pun) or «зустріч».

import type { PoolTextMap } from '../../../pools/schema.js';

export const uk: PoolTextMap = {
  // ── 0 · who — nominative ─────────────────────────────────────────────────
  'who.dev-dba': 'параноїдальний адмін баз даних',
  'who.dev-junior-programmer': 'шалено самовпевнений джун',
  'who.dev-senior-developer': 'вигорілий сеньйор-розробник',
  'who.dev-team-leader': 'невиправно оптимістичний тімлід',
  'who.dev-project-manager': 'одержимий діаграмами Ганта проджект-менеджер',

  // ── 1 · withWhom — instrumental, «з/із/зі» inline ────────────────────────
  'with.dev-software-tester': 'зі зловтішним тестувальником-руйнівником',
  'with.dev-infrastructure-architect': 'з архітектором інфраструктури та його вічними квадратиками',
  'with.dev-vibe-coder': 'з босоногим вайб-кодером',
  'with.dev-ai-fleet-captain': 'з капітаном флотилії із сорока запущених ШІ-агентів',
  'with.dev-neuroslop-fixer': 'з виснаженим розгрібачем нейрослопу',

  // ── 2 · where — locative, preposition inline ─────────────────────────────
  'where.dev-open-plan-office': 'у галасливому опенспейсі',
  'where.dev-server-room': 'у крижаній серверній',
  'where.dev-meeting-room': 'на нескінченному стендапі',
  'where.dev-home-office': 'за кухонним столом з офіційним статусом домашнього офісу',
  'where.dev-hackathon': 'на хакатоні до самого ранку',

  // ── 3 · when — adverbial ─────────────────────────────────────────────────
  'when.dev-friday-release': "у п'ятницю о п'ятій перед самим релізом",
  'when.dev-outage': 'посеред аварії на проді',
  'when.dev-before-the-demo': "за п'ять хвилин до великого демо",
  'when.dev-ai-down': 'у день падіння ШІ-асистента',
  'when.dev-sprint-end': 'в останній день спринту',

  // ── 4 · did — plural past ────────────────────────────────────────────────
  'did.dev-arguing-with-chatbot': 'вмовляли ШІ пофіксити свій же баг',
  'did.dev-rewrite': 'двічі переписали всю систему з нуля',
  'did.dev-green-tests': 'згенерували 4000 зелених тестів без жодної перевірки',
  'did.dev-off-and-on': 'вимкнули все й увімкнули знову',
  'did.dev-boxes-and-arrows': 'провели мітинг з планування наступного мітингу',

  // ── 5 · why ──────────────────────────────────────────────────────────────
  'why.dev-ten-x': 'щоб стати 10x-розробниками',
  'why.dev-ai-said-so': 'бо ШІ назвав це геніальною ідеєю',
  'why.dev-tech-debt': 'щоб нарешті погасити технічний борг',
  'why.dev-resume': 'заради гарного рядка в резюме',
  'why.dev-pizza': 'за безкоштовну піцу й стікер',

  // ── 6 · ending — clause following «Зрештою …» ────────────────────────────
  'end.dev-coffee-machine': 'прод упав і потягнув за собою кавомашину',
  'end.dev-ai-on-holiday': 'ШІ перебрав на себе весь проєкт і пішов у відпустку',
  'end.dev-bug-trophy': 'баг став фічею й отримав нагороду',
  'end.dev-rollback': 'усе відкотили до минулого вівторка',
  'end.dev-backlog-tower': 'беклог виріс вищим за саму будівлю',
};
