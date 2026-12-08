// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — English display texts (B-33), as the owner
// edited them on 2026-12-07. A display text is in no cache key, so it stays
// free to change after the pictures are drawn. Authored against the English
// template
//   "{0} and {1} were {2} {3}. They {4} {5}. In the end, {6}."
// and its per-slot rules (pools/text/en.ts); lowercase except acronyms and
// proper nouns. Australian spelling, unlike the base game's US English (owner
// decision 2026-12-07).

import type { PoolTextMap } from '../../../pools/schema.js';

export const en: PoolTextMap = {
  // ── 0 · who ───────────────────────────────────────────────────────────────
  'who.dev-dba': 'a paranoid DBA',
  'who.dev-junior-programmer': 'a wildly confident junior programmer',
  'who.dev-senior-developer': 'a burnt-out senior developer',
  'who.dev-team-leader': 'an endlessly optimistic team leader',
  'who.dev-project-manager': 'a Gantt-chart-obsessed project manager',

  // ── 1 · withWhom — bare noun phrase; the template supplies "and" ──────────
  'with.dev-software-tester': 'a gleefully destructive software tester',
  'with.dev-infrastructure-architect': 'an infrastructure architect who only draws boxes',
  'with.dev-vibe-coder': 'a barefoot vibe coder',
  'with.dev-ai-fleet-captain': 'an AI fleet manager with forty agents running',
  'with.dev-neuroslop-fixer': 'an exhausted neuroslop fixer',

  // ── 2 · where — carries its own preposition ──────────────────────────────
  'where.dev-open-plan-office': 'in an open-plan office',
  'where.dev-server-room': 'in a freezing server room',
  'where.dev-meeting-room': 'at a stand-up meeting that never ended',
  'where.dev-home-office': 'at a kitchen table that was officially a home office',
  'where.dev-hackathon': 'at an all-night hackathon',

  // ── 3 · when ─────────────────────────────────────────────────────────────
  'when.dev-friday-release': 'at five on a Friday, right before the release',
  'when.dev-outage': 'in the middle of a production outage',
  'when.dev-before-the-demo': 'five minutes before the big demo',
  'when.dev-ai-down': 'on the day the AI assistant went down',
  'when.dev-sprint-end': 'on the last day of a sprint',

  // ── 4 · did — simple past, plural ────────────────────────────────────────
  'did.dev-arguing-with-chatbot': 'asked the AI to fix the bug the AI had written',
  'did.dev-rewrite': 'rewrote the whole system from scratch, twice',
  'did.dev-green-tests': 'generated 4,000 tests that all passed and tested nothing',
  'did.dev-off-and-on': 'turned everything off and on again',
  'did.dev-boxes-and-arrows': 'held a meeting to plan the next meeting',

  // ── 5 · why — opens with a connective ────────────────────────────────────
  'why.dev-ten-x': 'to become 10x more productive',
  'why.dev-ai-said-so': 'because the AI said it was a brilliant idea',
  'why.dev-tech-debt': 'in order to finally pay off the technical debt',
  'why.dev-resume': 'so that it would look great on their résumés',
  'why.dev-pizza': 'for free pizza and a sticker',

  // ── 6 · ending — reads after "In the end, " ──────────────────────────────
  'end.dev-coffee-machine': 'production went down and took the coffee machine with it',
  'end.dev-ai-on-holiday': 'the AI took over the project and went on holiday',
  'end.dev-bug-trophy': 'the bug became a feature and won an award',
  'end.dev-rollback': 'everything was rolled back to last Tuesday',
  'end.dev-backlog-tower': 'the backlog grew taller than the building',
};
