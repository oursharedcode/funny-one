// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Cantonese display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-yue-review — machine-translated stub awaiting native Cantonese review per CONTRIBUTING.md.
//
// Authored against the base Cantonese template and its per-slot rules, which
// pools/text/yue.ts sets out: "{3}，{0}{1}喺{2}{4}，{5}。最後，{6}。" — slot 1
// opening with 同, slot 2 a bare place closed by its own locative (入面/度/
// 上面; the template adds 喺), slot 4 a completed verb (咗/晒), slot 5 opening
// with 為咗/因為, slot 6 a full clause; no text ends in punctuation. Numbers
// are written in characters, as the base pools write them.
//
// Adapted, not translated (B-36), in written Hong Kong Cantonese as an IT team
// speaks it, code-mixing English where the office does: DBA, junior / senior,
// team lead, PM, Gantt chart, tester, infra architect, vibe coder, AI agent,
// server房, stand-up meeting, home office, hackathon, release, production,
// demo, sprint, system, test / pass, plan, idea, CV, pizza, feature, rollback,
// backlog. Cantonese carries the jokes: 自信爆燈, burn out咗, 樂觀到冇得救,
// 走火入魔 (obsessed), 嘈到拆天, 凍到震, 通頂 (an all-nighter), 熄晒再開過 (off
// and on again), 拉埋…一齊落水 (dragged down with it), and 執手尾 (cleaning up
// after someone) for the neuroslop fixer, who cleans up after the AI.
// For the reviewer: whether the English mix still reads to a non-IT player;
// 飯枱 (the dining table of a small flat) stands in for the kitchen table.

import type { PoolTextMap } from '../../../pools/schema.js';

export const yue: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': '一個成日疑神疑鬼嘅DBA',
  'who.dev-junior-programmer': '一個自信爆燈嘅junior programmer',
  'who.dev-senior-developer': '一個burn out咗嘅senior developer',
  'who.dev-team-leader': '一個樂觀到冇得救嘅team lead',
  'who.dev-project-manager': '一個對Gantt chart走火入魔嘅PM',

  // ── 1 · withWhom — opens with 同 ─────────────────────────────────────────
  'with.dev-software-tester': '同一個以整爛system為樂嘅tester',
  'with.dev-infrastructure-architect': '同一個淨係識畫格仔嘅infra architect',
  'with.dev-vibe-coder': '同一個打赤腳嘅vibe coder',
  'with.dev-ai-fleet-captain': '同一個同時run緊四十個AI agent嘅艦隊指揮官',
  'with.dev-neuroslop-fixer': '同一個幫AI執手尾執到虛脫嘅維修員',

  // ── 2 · where — bare place, the template adds 喺 ────────────────────────
  'where.dev-open-plan-office': '一間嘈到拆天嘅開放式辦公室入面',
  'where.dev-server-room': '一間凍到震嘅server房入面',
  'where.dev-meeting-room': '一個永遠開唔完嘅stand-up meeting度',
  'where.dev-home-office': '一張正式兼任home office嘅飯枱度',
  'where.dev-hackathon': '一場通頂嘅hackathon度',

  // ── 3 · when ─────────────────────────────────────────────────────────────
  'when.dev-friday-release': '禮拜五下晝五點、release之前一刻',
  'when.dev-outage': '成個production down晒嗰陣',
  'when.dev-before-the-demo': '大demo開始前五分鐘',
  'when.dev-ai-down': 'AI助手罷工嗰日',
  'when.dev-sprint-end': '個sprint最後一日',

  // ── 4 · did — completed (咗/晒) ──────────────────────────────────────────
  'did.dev-arguing-with-chatbot': '同AI拗咗成日，要佢改返自己寫嘅bug',
  'did.dev-rewrite': '將成個system由零開始重寫咗兩次',
  'did.dev-green-tests': '整咗四千個test，個個pass晒但乜都冇測到',
  'did.dev-off-and-on': '將部部機都熄晒再開過',
  'did.dev-boxes-and-arrows': '開咗個會嚟plan下一個會',

  // ── 5 · why — opens with 為咗/因為 ──────────────────────────────────────
  'why.dev-ten-x': '為咗變成傳說中嘅十倍工程師',
  'why.dev-ai-said-so': '因為AI話呢個idea好天才',
  'why.dev-tech-debt': '為咗一次過還清晒啲技術債',
  'why.dev-resume': '為咗令佢哋嘅CV更加好睇',
  'why.dev-pizza': '為咗免費pizza同一張貼紙',

  // ── 6 · ending — full clause ─────────────────────────────────────────────
  'end.dev-coffee-machine': 'production冧咗，仲拉埋部咖啡機一齊落水',
  'end.dev-ai-on-holiday': 'AI接管咗成個project，跟住自己去咗度假',
  'end.dev-bug-trophy': '個bug變咗feature，仲攞咗個獎',
  'end.dev-rollback': '所有嘢rollback返去上個禮拜二',
  'end.dev-backlog-tower': '個backlog疊到比成棟大廈仲高',
};
