// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — French display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-fr-review — machine-translated stub awaiting native French review per CONTRIBUTING.md.
//
// Authored against the base French template and its per-slot rules, which
// pools/text/fr.ts sets out: "{0} avec {1} {3} {2} a {4} {5}. Finalement, ça
// s'est terminé par {6}." — slot 1 with no "avec", slots 3 and 2 with their
// own prepositions (slot 3 is read first, back to back with slot 2), slot 4 a
// bare past participle after the template's "a" (so never a verb taking
// "être"), slot 5 with its own connective, slot 6 a noun phrase. Slot 0 holds
// no "avec" of its own, and slot 4 no comma that slot 5 would leave hanging.
//
// For the native reviewer: written the way a French dev team talks —
// franglais where the trade uses it (dev junior / senior, burn-out, team
// leader, open space, stand-up, from scratch, bug, feature, rollback, backlog,
// sprint, sticker, «mise en prod», «tests au vert») and French where it does
// (IA, dette technique, chef de projet, diagramme de Gantt, salle serveurs).
// "AI slop" keeps the pack's own coinage, «neuroslop» (the trade says «slop
// IA»); «pondu» is the colloquial "written" of code. The fleet manager is a
// «gestionnaire de flotte» who «fait tourner» his agents, as one runs jobs.
// «10x» keeps the meme's digits; 4,000 is spelt out, as the base pools spell
// numbers. Unsure: «team leader» against «tech lead» or «lead dev», and
// whether «from scratch» reads to the non-developers at the table («de zéro»
// is the plain French).

import type { PoolTextMap } from '../../../pools/schema.js';

export const fr: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': 'un DBA paranoïaque',
  'who.dev-junior-programmer': 'un dev junior beaucoup trop sûr de lui',
  'who.dev-senior-developer': 'un dev senior en plein burn-out',
  'who.dev-team-leader': "un team leader d'un optimisme à toute épreuve",
  'who.dev-project-manager': 'un chef de projet accro aux diagrammes de Gantt',

  // ── 1 · withWhom — no "avec", the template supplies it ───────────────────
  'with.dev-software-tester': 'un testeur ravi de tout casser',
  'with.dev-infrastructure-architect': 'un architecte infra qui ne dessine que des boîtes',
  'with.dev-vibe-coder': 'un vibe codeur pieds nus',
  'with.dev-ai-fleet-captain': 'un gestionnaire de flotte qui fait tourner quarante agents IA',
  'with.dev-neuroslop-fixer': 'un réparateur de neuroslop à bout de forces',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.dev-open-plan-office': 'dans un open space',
  'where.dev-server-room': 'dans une salle serveurs glaciale',
  'where.dev-meeting-room': "à un stand-up qui n'en finissait plus",
  'where.dev-home-office': 'à une table de cuisine qui servait officiellement de bureau',
  'where.dev-hackathon': 'à un hackathon qui a duré toute la nuit',

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.dev-friday-release': 'un vendredi à dix-sept heures, juste avant la mise en prod',
  'when.dev-outage': 'en pleine panne de prod',
  'when.dev-before-the-demo': 'cinq minutes avant la grande démo',
  'when.dev-ai-down': "le jour où l'assistant IA est tombé en panne",
  'when.dev-sprint-end': 'le dernier jour du sprint',

  // ── 4 · did — past participle after "a" ──────────────────────────────────
  'did.dev-arguing-with-chatbot': "demandé à l'IA de corriger le bug que l'IA avait pondu",
  'did.dev-rewrite': 'réécrit deux fois tout le système from scratch',
  'did.dev-green-tests': 'généré quatre mille tests tous au vert qui ne testaient rien',
  'did.dev-off-and-on': 'tout éteint puis tout rallumé',
  'did.dev-boxes-and-arrows': 'organisé une réunion pour préparer la prochaine réunion',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.dev-ten-x': 'pour devenir des devs 10x',
  'why.dev-ai-said-so': "parce que l'IA a dit que c'était une idée géniale",
  'why.dev-tech-debt': 'afin de rembourser une bonne fois pour toutes la dette technique',
  'why.dev-resume': 'pour que ça fasse bien sur leurs CV',
  'why.dev-pizza': "en échange de pizzas gratuites et d'un sticker",

  // ── 6 · ending — noun phrase after "terminé par" ─────────────────────────
  'end.dev-coffee-machine': 'une panne de prod qui a emporté la machine à café avec elle',
  'end.dev-ai-on-holiday': "l'IA qui a pris le contrôle du projet puis est partie en vacances",
  'end.dev-bug-trophy': 'un bug devenu une feature qui a même remporté un prix',
  'end.dev-rollback': "un rollback complet jusqu'à mardi dernier",
  'end.dev-backlog-tower': "un backlog devenu plus haut que l'immeuble",
};
