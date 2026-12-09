// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Simplified Chinese display texts (B-36),
// machine-drafted for Step 145 from the owner's English (en.ts).
// needs-zh-review — machine-translated stub awaiting native Chinese review per CONTRIBUTING.md.
//
// Authored against the base Chinese template and its per-slot rules, which
// pools/text/zh.ts sets out: "{3}，{0}{1}在{2}{4}{5}。最后，{6}。" — slot 1
// opening with 和/跟, slot 2 a bare place with its own locative (the template
// adds 在), slot 4 a verb with 了 running straight into slot 5, slot 5 opening
// with 为了/因为, slot 6 a full clause; no text ends in punctuation. Numbers
// are written in characters, as the base pools write them.
//
// Adapted, not translated (B-36), in the words a Mainland team uses: DBA, AI,
// bug and Demo stay in Latin letters; 站会 (stand-up), 上线 (release), 迭代
// (sprint), 生产环境 / 宕机 / 挂了 (production, down), 回滚 (rollback), 技术债,
// 需求单 (backlog tickets), 智能体 (AI agents), 氛围编程 (vibe coding). The
// jokes ride local idioms: 迷之自信 (inexplicably confident), 被加班掏空
// (hollowed out by overtime; the drafter's 996 was dropped by the lead agent
// as too pointed a labour-politics term for a work-safe pack), 打鸡血
// (permanently pumped up), 重启大法 (the off-and-on-again cure), 十倍工程师 (the 10x engineer),
// 给简历镀金 (gilding the CV), and the bug 摇身一变成了新功能 ("it's not a bug,
// it's a feature"). "Neuroslop" became AI垃圾代码, and its fixer a 清道夫
// (sweeper), drawn as the mechanic with the bucket.
// For the reviewer: a team might say plain 测试 for 测试工程师.

import type { PoolTextMap } from '../../../pools/schema.js';

export const zh: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': '一个疑神疑鬼的DBA',
  'who.dev-junior-programmer': '一个迷之自信的菜鸟程序员',
  'who.dev-senior-developer': '一个被加班掏空的老码农',
  'who.dev-team-leader': '一个永远在打鸡血的组长',
  'who.dev-project-manager': '一个痴迷甘特图的项目经理',

  // ── 1 · withWhom — opens with 和/跟 ────────────────────────────────────
  'with.dev-software-tester': '和一个以搞破坏为乐的测试工程师',
  'with.dev-infrastructure-architect': '和一个只会画框框的基础架构师',
  'with.dev-vibe-coder': '和一个光着脚的氛围编程选手',
  'with.dev-ai-fleet-captain': '和一个同时跑着四十个智能体的AI舰队指挥官',
  'with.dev-neuroslop-fixer': '和一个累瘫了的AI垃圾代码清道夫',

  // ── 2 · where — bare place, the template adds 在 ────────────────────────
  'where.dev-open-plan-office': '一间吵吵闹闹的开放式办公室里',
  'where.dev-server-room': '一间冷得像冰窖的机房里',
  'where.dev-meeting-room': '一场永远开不完的站会上',
  'where.dev-home-office': '一张正式兼任居家办公室的餐桌旁',
  'where.dev-hackathon': '一场通宵的黑客马拉松上',

  // ── 3 · when ─────────────────────────────────────────────────────────────
  'when.dev-friday-release': '在周五下午五点、眼看就要上线的时候',
  'when.dev-outage': '在生产环境大面积宕机的时候',
  'when.dev-before-the-demo': '在重要Demo开始前五分钟',
  'when.dev-ai-down': '在AI助手罢工的那一天',
  'when.dev-sprint-end': '在迭代的最后一天',

  // ── 4 · did — with 了 ────────────────────────────────────────────────────
  'did.dev-arguing-with-chatbot': '求着AI改了半天它自己写的bug',
  'did.dev-rewrite': '把整个系统推倒重写了两遍',
  'did.dev-green-tests': '生成了四千个全绿却什么都没测的测试用例',
  'did.dev-off-and-on': '祭出了重启大法，把所有插头拔了又插',
  'did.dev-boxes-and-arrows': '开了一个会，专门规划下一个会',

  // ── 5 · why — opens with 为了/因为 ──────────────────────────────────────
  'why.dev-ten-x': '为了成为传说中的十倍工程师',
  'why.dev-ai-said-so': '因为AI说这个主意简直天才',
  'why.dev-tech-debt': '为了一口气还清所有技术债',
  'why.dev-resume': '为了给简历镀金',
  'why.dev-pizza': '为了免费披萨和一张贴纸',

  // ── 6 · ending — full clause ─────────────────────────────────────────────
  'end.dev-coffee-machine': '生产环境挂了，还把咖啡机一起带走了',
  'end.dev-ai-on-holiday': 'AI接管了项目，然后自己度假去了',
  'end.dev-bug-trophy': '那个bug摇身一变成了新功能，还拿了奖',
  'end.dev-rollback': '一切都回滚到了上周二',
  'end.dev-backlog-tower': '积压的需求单堆得比整栋楼还高',
};
