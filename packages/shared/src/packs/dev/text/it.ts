// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Italian display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-it-review — machine-translated stub awaiting native Italian review per CONTRIBUTING.md.
//
// Authored against the base Italian template and its per-slot rules, which
// pools/text/it.ts sets out: "{0} con {1} {3} {2} {4} {5}. Alla fine, è finita
// con {6}." — slot 1 with no "con", slots 3 and 2 with their own prepositions
// (slot 3 is read first, back to back with slot 2), slot 4 a passato remoto in
// the 3rd person singular, slot 5 with its own connective, slot 6 a noun
// phrase. Slot 0 holds no "con" of its own, and slot 4 no comma that slot 5
// would leave hanging.
//
// For the native reviewer: written the way an Italian dev team talks —
// English where the trade uses it (DBA, junior, senior, burnout, team leader,
// project manager, tester, vibe coder, open space, stand-up, demo, sprint,
// bug, feature, rollback, backlog, sticker, «un down in produzione», «test
// tutti verdi») and Italian where it does (IA, debito tecnico, rilascio, sala
// server, diagrammi di Gantt, riunione). "AI slop" keeps the pack's own
// coinage, «neuroslop» (the trade says «slop»). The fleet manager is a «fleet
// manager» who «fa girare» his agents, as one runs jobs; the kitchen table is
// «adibito a ufficio», in the bureaucrat's own phrase for "officially".
// «10x» keeps the meme's digits; 4,000 is spelt out, as the base pools spell
// numbers. Unsure: whether «un down» reads to the non-developers at the table
// («un guasto in produzione» is the plain Italian).

import type { PoolTextMap } from '../../../pools/schema.js';

export const it: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': 'un DBA paranoico',
  'who.dev-junior-programmer': 'un programmatore junior fin troppo sicuro di sé',
  'who.dev-senior-developer': 'uno sviluppatore senior in pieno burnout',
  'who.dev-team-leader': 'un team leader inguaribilmente ottimista',
  'who.dev-project-manager': 'un project manager ossessionato dai diagrammi di Gantt',

  // ── 1 · withWhom — no "con", the template supplies it ────────────────────
  'with.dev-software-tester': 'un tester che si diverte a rompere tutto',
  'with.dev-infrastructure-architect':
    'un architetto di infrastrutture che disegna solo quadratini',
  'with.dev-vibe-coder': 'un vibe coder scalzo',
  'with.dev-ai-fleet-captain': 'un fleet manager che fa girare quaranta agenti IA',
  'with.dev-neuroslop-fixer': 'un riparatore di neuroslop sfinito',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.dev-open-plan-office': 'in un open space',
  'where.dev-server-room': 'in una sala server gelida',
  'where.dev-meeting-room': 'a uno stand-up che non finiva più',
  'where.dev-home-office': 'a un tavolo da cucina ufficialmente adibito a ufficio',
  'where.dev-hackathon': 'a un hackathon durato tutta la notte',

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.dev-friday-release': 'un venerdì alle cinque, proprio prima del rilascio',
  'when.dev-outage': 'nel bel mezzo di un down in produzione',
  'when.dev-before-the-demo': 'cinque minuti prima della grande demo',
  'when.dev-ai-down': "il giorno in cui l'assistente IA andò giù",
  'when.dev-sprint-end': "l'ultimo giorno dello sprint",

  // ── 4 · did — passato remoto, 3rd person singular ────────────────────────
  'did.dev-arguing-with-chatbot': "chiese all'IA di correggere il bug scritto dall'IA",
  'did.dev-rewrite': 'riscrisse due volte tutto il sistema da zero',
  'did.dev-green-tests': 'generò quattromila test tutti verdi che non testavano niente',
  'did.dev-off-and-on': 'spense tutto e poi lo riaccese',
  'did.dev-boxes-and-arrows': 'organizzò una riunione per pianificare la riunione successiva',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.dev-ten-x': 'per diventare sviluppatori 10x',
  'why.dev-ai-said-so': "perché l'IA aveva detto che era un'idea geniale",
  'why.dev-tech-debt': 'così da saldare finalmente il debito tecnico',
  'why.dev-resume': 'perché facesse un figurone sul curriculum',
  'why.dev-pizza': 'in cambio di una pizza gratis e di uno sticker',

  // ── 6 · ending — noun phrase after "è finita con" ────────────────────────
  'end.dev-coffee-machine': 'il crollo della produzione, macchinetta del caffè compresa',
  'end.dev-ai-on-holiday': "l'IA che prese il controllo del progetto e se ne andò in vacanza",
  'end.dev-bug-trophy': 'un bug diventato una feature e pure premiato',
  'end.dev-rollback': 'un rollback di tutto fino a martedì scorso',
  'end.dev-backlog-tower': 'un backlog diventato più alto del palazzo',
};
