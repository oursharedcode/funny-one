// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Indonesian display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-id-review — machine-translated stub awaiting native Indonesian review per CONTRIBUTING.md.
//
// Authored against the base Indonesian template and its per-slot rules, which
// pools/text/id.ts sets out: "{0} bersama {1} {3} {2} {4} {5}. Akhirnya,
// semuanya berakhir dengan {6}." — slot 1 with no "bersama", slots 3 and 2
// (read in that order) with their own prepositions, slot 4 an active verb,
// slot 5 opening with untuk/karena/demi/supaya/agar, slot 6 a noun phrase.
// Numbers are words, as in the base pools; day names are capitalised (Jumat,
// Selasa) as Indonesian spelling has them.
//
// For the native reviewer: written the way Indonesian developers talk —
// standard Indonesian carrying the English loanwords the trade uses as they
// are (DBA, programmer, developer, team lead, project manager, Gantt chart,
// tester, vibe coder, bug, sprint, daily stand-up, hackathon, backlog,
// rollback, burnout, down, WFH, CV) and Indonesian where the trade does
// (rilis, utang teknis, sistem produksi, agen AI, fitur, demo ke klien).
// "AI slop" is «kode sampah AI» and its fixer a «tukang tambal», the roadside
// patcher, as the picture draws a mechanic in coveralls. "10x" is «sepuluh
// kali lipat». "A meeting to plan the next meeting" is a «rapat persiapan»,
// so slot 4 carries no "untuk" for slot 5 to double. Unsure: the register of
// «percaya dirinya selangit» and «mentereng» (or plainer «keren»), and
// whether «tak kunjung bubar» or «nggak bubar-bubar» suits the table better.

import type { PoolTextMap } from '../../../pools/schema.js';

export const id: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': 'seorang DBA yang paranoid',
  'who.dev-junior-programmer': 'seorang programmer junior yang percaya dirinya selangit',
  'who.dev-senior-developer': 'seorang developer senior yang sudah burnout',
  'who.dev-team-leader': 'seorang team lead yang optimismenya tak pernah habis',
  'who.dev-project-manager': 'seorang project manager yang terobsesi dengan Gantt chart',

  // ── 1 · withWhom — no "bersama", the template supplies it ────────────────
  'with.dev-software-tester': 'seorang tester yang riang gembira merusak segalanya',
  'with.dev-infrastructure-architect': 'seorang arsitek infrastruktur yang hanya menggambar kotak',
  'with.dev-vibe-coder': 'seorang vibe coder tanpa alas kaki',
  'with.dev-ai-fleet-captain': 'seorang manajer armada AI yang menjalankan empat puluh agen',
  'with.dev-neuroslop-fixer': 'seorang tukang tambal kode sampah AI yang kelelahan',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.dev-open-plan-office': 'di kantor tanpa sekat yang berisik',
  'where.dev-server-room': 'di ruang server yang dingin membeku',
  'where.dev-meeting-room': 'di daily stand-up yang tak kunjung bubar',
  'where.dev-home-office': 'di meja makan yang resminya jadi kantor WFH',
  'where.dev-hackathon': 'di hackathon semalam suntuk',

  // ── 3 · when — its own preposition, read before slot 2 ───────────────────
  'when.dev-friday-release': 'pada Jumat pukul lima sore, tepat sebelum rilis',
  'when.dev-outage': 'saat sistem produksi sedang down',
  'when.dev-before-the-demo': 'lima menit sebelum demo penting di depan klien',
  'when.dev-ai-down': 'pada hari ketika asisten AI mendadak mati',
  'when.dev-sprint-end': 'pada hari terakhir sprint',

  // ── 4 · did ──────────────────────────────────────────────────────────────
  'did.dev-arguing-with-chatbot': 'menyuruh AI memperbaiki bug buatan AI itu sendiri',
  'did.dev-rewrite': 'menulis ulang seluruh sistem dari nol, dua kali',
  'did.dev-green-tests': 'membuat empat ribu tes yang lolos semua tapi tak menguji apa pun',
  'did.dev-off-and-on': 'mematikan semua perangkat lalu menyalakannya lagi',
  'did.dev-boxes-and-arrows': 'menggelar rapat persiapan rapat berikutnya',

  // ── 5 · why — opens with untuk/karena/demi/supaya/agar ───────────────────
  'why.dev-ten-x': 'untuk menjadi sepuluh kali lipat lebih produktif',
  'why.dev-ai-said-so': 'karena AI bilang itu ide yang brilian',
  'why.dev-tech-debt': 'agar utang teknis bisa lunas juga',
  'why.dev-resume': 'supaya CV mereka makin mentereng',
  'why.dev-pizza': 'demi pizza gratis dan satu stiker',

  // ── 6 · ending — noun phrase after "berakhir dengan" ─────────────────────
  'end.dev-coffee-machine': 'sistem produksi yang tumbang dan ikut menyeret mesin kopi',
  'end.dev-ai-on-holiday': 'AI yang mengambil alih proyek lalu pergi berlibur',
  'end.dev-bug-trophy': 'bug yang berubah jadi fitur lalu menang penghargaan',
  'end.dev-rollback': 'rollback besar-besaran ke Selasa minggu lalu',
  'end.dev-backlog-tower': 'backlog yang menjulang lebih tinggi dari gedung kantor',
};
