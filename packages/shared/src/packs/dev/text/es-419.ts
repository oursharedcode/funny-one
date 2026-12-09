// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Latin American Spanish display texts (B-36),
// machine-drafted for Step 145 from the owner's English (en.ts).
// needs-es-419-review — machine-translated stub awaiting native Spanish (LatAm) review per CONTRIBUTING.md.
//
// Authored against the base Spanish template and its per-slot rules, which
// pools/text/es-419.ts sets out: "{0} con {1} {3} {2} {4} {5}. Al final,
// terminó con {6}." — slot 1 with no "con", slots 3 and 2 with their own
// prepositions (slot 3 is read first, back to back with slot 2), slot 4 a
// pretérito in the 3rd person singular, slot 5 with its own connective, slot 6
// a noun phrase. Slot 0 holds no "con" of its own («obsesionado por»), so none
// comes before the template's.
//
// For the native reviewer: written the way a Latin American dev team talks,
// in neutral Spanish with no one country's slang — English where the trade
// uses it (DBA, junior, senior, burnout, team lead, project manager, tester,
// vibe coder, daily, home office, demo, sprint, bug, feature, rollback,
// backlog, sticker, «pruebas en verde») and the region's own words where it
// has them (IA, deuda técnica, pase a producción, cuarto de servidores,
// prender, planear, «se cayó», «tumbó»), apart from es-es's Peninsular ones.
// "AI slop" keeps the pack's own coinage, «neuroslop». The fleet manager is a
// «gestor de flota» with forty agents «corriendo», as one runs a process.
// «10x» keeps the meme's digits; 4,000 is spelt out, as the base pools spell
// numbers. Unsure: «pase a producción» (Mexico, Peru) against «salida a
// producción» or plain «deploy», and «la daily» (feminine, as most teams say).

import type { PoolTextMap } from '../../../pools/schema.js';

export const es419: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': 'un DBA paranoico',
  'who.dev-junior-programmer': 'un programador junior que se creía el mejor del mundo',
  'who.dev-senior-developer': 'un desarrollador senior en pleno burnout',
  'who.dev-team-leader': 'un team lead optimista sin remedio',
  'who.dev-project-manager': 'un project manager obsesionado por los diagramas de Gantt',

  // ── 1 · withWhom — no "con", the template supplies it ────────────────────
  'with.dev-software-tester': 'un tester feliz de romper todo',
  'with.dev-infrastructure-architect': 'un arquitecto de infraestructura que solo dibuja cuadritos',
  'with.dev-vibe-coder': 'un vibe coder descalzo',
  'with.dev-ai-fleet-captain': 'un gestor de flota que tenía cuarenta agentes de IA corriendo',
  'with.dev-neuroslop-fixer': 'un reparador de neuroslop exhausto',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.dev-open-plan-office': 'en una oficina de espacio abierto',
  'where.dev-server-room': 'en un cuarto de servidores helado',
  'where.dev-meeting-room': 'en una daily que nunca terminaba',
  'where.dev-home-office': 'en una mesa de cocina declarada oficialmente home office',
  'where.dev-hackathon': 'en un hackathon de toda la noche',

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.dev-friday-release': 'un viernes a las cinco, justo antes del pase a producción',
  'when.dev-outage': 'en medio de una caída en producción',
  'when.dev-before-the-demo': 'cinco minutos antes de la gran demo',
  'when.dev-ai-down': 'el día que se cayó el asistente de IA',
  'when.dev-sprint-end': 'el último día del sprint',

  // ── 4 · did — pretérito, 3rd person singular ─────────────────────────────
  'did.dev-arguing-with-chatbot': 'le pidió a la IA que arreglara el bug que la IA había escrito',
  'did.dev-rewrite': 'reescribió desde cero todo el sistema dos veces',
  'did.dev-green-tests': 'generó cuatro mil pruebas en verde que no probaban nada',
  'did.dev-off-and-on': 'apagó todo y lo volvió a prender',
  'did.dev-boxes-and-arrows': 'organizó una reunión para planear la próxima reunión',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.dev-ten-x': 'para volverse desarrolladores 10x',
  'why.dev-ai-said-so': 'porque la IA dijo que era una idea brillante',
  'why.dev-tech-debt': 'para pagar de una vez por todas la deuda técnica',
  'why.dev-resume': 'para que se viera increíble en el currículum',
  'why.dev-pizza': 'a cambio de pizza gratis y un sticker',

  // ── 6 · ending — noun phrase after "terminó con" ─────────────────────────
  'end.dev-coffee-machine': 'una caída de producción que también tumbó la cafetera',
  'end.dev-ai-on-holiday': 'la IA que se apoderó del proyecto y se fue de vacaciones',
  'end.dev-bug-trophy': 'un bug convertido en feature que hasta ganó un premio',
  'end.dev-rollback': 'un rollback completo al martes pasado',
  'end.dev-backlog-tower': 'un backlog que creció hasta superar el edificio',
};
