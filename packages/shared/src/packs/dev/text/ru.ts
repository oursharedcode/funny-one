// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Russian display texts (B-36), drafted by the agent
// for Step 145 from the owner's English (en.ts) and read by the owner before
// the deploy (decision F2 A; "ok tested", 2026-12-09), so not on B-3's pile;
// free to change, as no display text is part of a cache key.
//
// The trade's own words, not a word-for-word translation (decision F3 A):
// джун, сеньор, тимлид, проджект-менеджер, вайб-кодер, нейрослоп, опенспейс,
// стендап, прод, релиз, демо, спринт, техдолг, баг, фича, бэклог. «AI fleet
// manager» is a captain, as the picture draws him.
//
// Authored against the base Russian template and its rules, which
// pools/text/ru.ts sets out: slot 0 nominative, slot 1 instrumental with
// «с/со» inline (enforced), slot 3 read before slot 2, slot 4 plural past,
// slot 6 a clause of at least three words (enforced). **Slots 0–4 carry no
// comma and no word polishRussianProse puts a comma before** (enforced), since
// the template joins them with nothing but spaces: a participle goes before
// its noun («с рисующим одни квадратики архитектором»), never after it.
// Lowercase except acronyms — capitals come from polishRussianProse.

import type { PoolTextMap } from '../../../pools/schema.js';

export const ru: PoolTextMap = {
  // ── 0 · who — nominative ─────────────────────────────────────────────────
  'who.dev-dba': 'параноидальный DBA',
  'who.dev-junior-programmer': 'до неприличия уверенный в себе джун',
  'who.dev-senior-developer': 'выгоревший сеньор',
  'who.dev-team-leader': 'неисправимо оптимистичный тимлид',
  'who.dev-project-manager': 'помешанный на диаграммах Ганта проджект-менеджер',

  // ── 1 · withWhom — instrumental, «с/со» inline ───────────────────────────
  'with.dev-software-tester': 'с радостно ломающим всё тестировщиком',
  'with.dev-infrastructure-architect': 'с рисующим одни квадратики архитектором',
  'with.dev-vibe-coder': 'с босоногим вайб-кодером',
  'with.dev-ai-fleet-captain': 'с капитаном флотилии из сорока ИИ-агентов',
  'with.dev-neuroslop-fixer': 'с измотанным разгребателем нейрослопа',

  // ── 2 · where — prepositional, preposition inline ────────────────────────
  'where.dev-open-plan-office': 'в шумном опенспейсе',
  'where.dev-server-room': 'в ледяной серверной',
  'where.dev-meeting-room': 'на нескончаемом стендапе',
  'where.dev-home-office': 'за кухонным столом в статусе домашнего офиса',
  'where.dev-hackathon': 'на ночном хакатоне',

  // ── 3 · when — adverbial, read before slot 2 ─────────────────────────────
  'when.dev-friday-release': 'в пятницу в пять вечера прямо перед релизом',
  'when.dev-outage': 'в самый разгар падения прода',
  'when.dev-before-the-demo': 'за пять минут до важного демо',
  'when.dev-ai-down': 'в день падения ИИ-ассистента',
  'when.dev-sprint-end': 'в последний день спринта',

  // ── 4 · did — plural past ────────────────────────────────────────────────
  'did.dev-arguing-with-chatbot': 'попросили ИИ починить им же написанный баг',
  'did.dev-rewrite': 'дважды переписали всю систему с нуля',
  'did.dev-green-tests': 'сгенерировали 4000 ничего не проверяющих зелёных тестов',
  'did.dev-off-and-on': 'выключили и снова включили всё',
  'did.dev-boxes-and-arrows': 'провели встречу по планированию следующей встречи',

  // ── 5 · why — «чтобы …» and «потому что …» collect their comma at render ──
  'why.dev-ten-x': 'чтобы стать теми самыми 10x-разработчиками',
  'why.dev-ai-said-so': 'потому что ИИ назвал это гениальной идеей',
  'why.dev-tech-debt': 'чтобы наконец закрыть техдолг',
  'why.dev-resume': 'чтобы красиво смотрелось в резюме',
  'why.dev-pizza': 'ради бесплатной пиццы и стикера',

  // ── 6 · ending — clause following «В итоге …» ────────────────────────────
  'end.dev-coffee-machine': 'прод упал и утащил за собой кофемашину',
  'end.dev-ai-on-holiday': 'ИИ захватил проект и ушёл в отпуск',
  'end.dev-bug-trophy': 'баг стал фичей и получил награду',
  'end.dev-rollback': 'всё откатили до прошлого вторника',
  'end.dev-backlog-tower': 'бэклог перерос здание',
};
