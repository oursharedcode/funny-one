// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Spain Spanish display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-es-es-review — machine-translated stub awaiting native Spanish (Spain)
// review per CONTRIBUTING.md.
//
// Authored against the base Spanish template and its per-slot rules, which
// pools/text/es-es.ts sets out: "{0} con {1} {3} {2} {4} {5}. Al final,
// terminó con {6}." — slot 1 with no "con", slots 3 and 2 with their own
// prepositions (slot 3 is read first, back to back with slot 2), slot 4 a
// pretérito in the 3rd person singular, slot 5 with its own connective, slot 6
// a noun phrase. Slot 0 holds no "con" of its own («enganchado a los
// diagramas», not «obsesionado con»), so none comes before the template's.
//
// For the native reviewer: written the way a dev team in Spain talks — English
// where the trade uses it (DBA, junior, senior, team leader, tester, vibe
// coder, daily, demo, sprint, bug, feature, rollback, backlog, «tests en
// verde») and Spain's own words where it has them (IA, deuda técnica, jefe de
// proyecto, subir a producción, oficina diáfana, despacho, pegatina,
// currículum, «estar quemado», «hecho polvo», «más chulo que un ocho»), to
// keep it apart from es-419. "AI slop" keeps the pack's own coinage,
// «neuroslop». The fleet manager is a «gestor de flota» with forty agents «en
// marcha». «10x» keeps the meme's digits; 4,000 is spelt out, as the base
// pools spell numbers. Unsure: «la daily» (feminine, as most Spanish teams
// say it) and whether «más chulo que un ocho» reads as overconfident rather
// than smartly dressed.

import type { PoolTextMap } from '../../../pools/schema.js';

export const esEs: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': 'un DBA paranoico',
  'who.dev-junior-programmer': 'un programador junior más chulo que un ocho',
  'who.dev-senior-developer': 'un desarrollador senior completamente quemado',
  'who.dev-team-leader': 'un team leader optimista a más no poder',
  'who.dev-project-manager': 'un jefe de proyecto enganchado a los diagramas de Gantt',

  // ── 1 · withWhom — no "con", the template supplies it ────────────────────
  'with.dev-software-tester': 'un tester que disfruta rompiéndolo todo',
  'with.dev-infrastructure-architect': 'un arquitecto de infraestructura que solo dibuja cajitas',
  'with.dev-vibe-coder': 'un vibe coder descalzo',
  'with.dev-ai-fleet-captain': 'un gestor de flota que tenía cuarenta agentes de IA en marcha',
  'with.dev-neuroslop-fixer': 'un reparador de neuroslop hecho polvo',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.dev-open-plan-office': 'en una oficina diáfana',
  'where.dev-server-room': 'en una sala de servidores helada',
  'where.dev-meeting-room': 'en una daily que no se acababa nunca',
  'where.dev-home-office': 'en una mesa de cocina convertida oficialmente en despacho',
  'where.dev-hackathon': 'en un hackathon que duró toda la noche',

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.dev-friday-release': 'un viernes a las cinco, justo antes de subir a producción',
  'when.dev-outage': 'en plena caída de producción',
  'when.dev-before-the-demo': 'cinco minutos antes de la gran demo',
  'when.dev-ai-down': 'el día en que se cayó el asistente de IA',
  'when.dev-sprint-end': 'el último día del sprint',

  // ── 4 · did — pretérito, 3rd person singular ─────────────────────────────
  'did.dev-arguing-with-chatbot': 'pidió a la IA que arreglara el bug que había escrito la IA',
  'did.dev-rewrite': 'reescribió dos veces todo el sistema desde cero',
  'did.dev-green-tests': 'generó cuatro mil tests en verde que no probaban nada',
  'did.dev-off-and-on': 'lo apagó todo y lo volvió a encender',
  'did.dev-boxes-and-arrows': 'montó una reunión para planificar la siguiente reunión',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.dev-ten-x': 'para convertirse en programadores 10x',
  'why.dev-ai-said-so': 'porque la IA dijo que era una idea genial',
  'why.dev-tech-debt': 'para saldar de una vez la deuda técnica',
  'why.dev-resume': 'para que quedara de lujo en el currículum',
  'why.dev-pizza': 'a cambio de pizza gratis y una pegatina',

  // ── 6 · ending — noun phrase after "terminó con" ─────────────────────────
  'end.dev-coffee-machine': 'una caída de producción que se llevó por delante la cafetera',
  'end.dev-ai-on-holiday': 'la IA adueñándose del proyecto y largándose de vacaciones',
  'end.dev-bug-trophy': 'un bug convertido en feature que encima ganó un premio',
  'end.dev-rollback': 'un rollback de todo hasta el martes pasado',
  'end.dev-backlog-tower': 'un backlog más alto que el propio edificio',
};
