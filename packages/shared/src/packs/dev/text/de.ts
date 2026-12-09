// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — German display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-de-review — machine-translated stub awaiting native German review per CONTRIBUTING.md.
//
// Authored against the base German template and its per-slot rules, which
// pools/text/de.ts sets out: "{0} mit {1} {3} {2} {4} {5}. Am Ende endete es
// mit {6}." — slot 1 a bare dative (no "mit"), slots 2 and 3 with their own
// prepositions (slot 3 is read first), slot 4 the only finite verb (past,
// plural), slot 5 with its own connective, slot 6 a dative noun phrase, so the
// ending card shows the template's whole last sentence (D1 A, Step 118).
// Slots 0–4 carry no comma — no relative clause or aside, which the template
// would leave unclosed before the next slot; participles stand in («nur
// Kästchen malenden», «nie endenden», «zum Homeoffice erklärten»). Slot 5
// prefers "um … zu", "für" and "auf Anraten" to "weil" and "damit".
//
// For the native reviewer: written the way a German dev team talks —
// Denglisch where the trade uses it (Bug, fixen, Release, Prod, Daily,
// Stand-up, Backlog, Rollback, Sprint, Teamlead, Junior-Dev, Vibe-Coder) and
// German where it does (KI, technische Schulden, Homeoffice, Großraumbüro,
// Produktionsstörung). "AI slop" is «KI-Slop» and its fixer an «Entrümpler»,
// the man who clears out a house. The fleet manager is a «Flottenkapitän»,
// as the picture draws a captain. «10x» keeps the meme's digits. Unsure:
// «das Backlog» or «der Backlog» (both heard; the Scrum Guide's German says
// das), and whether «Prod» reads to the non-developers at the table.

import type { PoolTextMap } from '../../../pools/schema.js';

export const de: PoolTextMap = {
  // ── 0 · who — nominative ─────────────────────────────────────────────────
  'who.dev-dba': 'ein paranoider Datenbank-Admin',
  'who.dev-junior-programmer': 'ein vor Selbstbewusstsein strotzender Junior-Dev',
  'who.dev-senior-developer': 'ein ausgebrannter Senior-Entwickler',
  'who.dev-team-leader': 'ein unverbesserlich optimistischer Teamlead',
  'who.dev-project-manager': 'ein von Gantt-Charts besessener Projektmanager',

  // ── 1 · withWhom — dative, the template supplies "mit" ───────────────────
  'with.dev-software-tester': 'einem Software-Tester mit diebischer Freude am Kaputtmachen',
  'with.dev-infrastructure-architect': 'einem nur Kästchen malenden Infrastruktur-Architekten',
  'with.dev-vibe-coder': 'einem barfüßigen Vibe-Coder',
  'with.dev-ai-fleet-captain': 'einem KI-Flottenkapitän mit vierzig parallel laufenden Agenten',
  'with.dev-neuroslop-fixer': 'einem erschöpften KI-Slop-Entrümpler',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.dev-open-plan-office': 'in einem Großraumbüro',
  'where.dev-server-room': 'in einem eiskalten Serverraum',
  'where.dev-meeting-room': 'in einem nie endenden Daily-Stand-up',
  'where.dev-home-office': 'am offiziell zum Homeoffice erklärten Küchentisch',
  'where.dev-hackathon': 'bei einem Hackathon bis zum Morgengrauen',

  // ── 3 · when — its own preposition, read before slot 2 ───────────────────
  'when.dev-friday-release': 'am Freitag um fünf kurz vor dem Release',
  'when.dev-outage': 'mitten in einer Produktionsstörung',
  'when.dev-before-the-demo': 'fünf Minuten vor der großen Demo',
  'when.dev-ai-down': 'am Tag des großen KI-Ausfalls',
  'when.dev-sprint-end': 'am letzten Tag des Sprints',

  // ── 4 · did — finite, past, plural ───────────────────────────────────────
  'did.dev-arguing-with-chatbot': 'ließen die KI ihren eigenen Bug fixen',
  'did.dev-rewrite': 'schrieben das ganze System zweimal von Grund auf neu',
  'did.dev-green-tests': 'generierten 4000 grüne Tests ohne jede Aussagekraft',
  'did.dev-off-and-on': 'schalteten alles aus und wieder ein',
  'did.dev-boxes-and-arrows': 'hielten ein Meeting zur Planung des nächsten Meetings ab',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.dev-ten-x': 'um 10x produktiver zu werden',
  'why.dev-ai-said-so': 'auf Anraten der KI, die das für eine geniale Idee hielt',
  'why.dev-tech-debt': 'um endlich die technischen Schulden abzubauen',
  'why.dev-resume': 'um ihre Lebensläufe aufzuhübschen',
  'why.dev-pizza': 'für Gratis-Pizza und einen Sticker',

  // ── 6 · ending — dative noun phrase after "mit" ──────────────────────────
  'end.dev-coffee-machine': 'einem Prod-Ausfall, der auch die Kaffeemaschine mitriss',
  'end.dev-ai-on-holiday': 'einer KI, die das Projekt übernahm und in den Urlaub fuhr',
  'end.dev-bug-trophy': 'einem Bug, der zum Feature wurde und einen Preis gewann',
  'end.dev-rollback': 'einem kompletten Rollback auf den Stand von letztem Dienstag',
  'end.dev-backlog-tower': 'einem Backlog, das höher wuchs als das ganze Gebäude',
};
