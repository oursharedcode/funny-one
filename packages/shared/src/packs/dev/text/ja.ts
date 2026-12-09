// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Japanese display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-ja-review — machine-translated stub awaiting native Japanese review per CONTRIBUTING.md.
//
// Authored against the base Japanese template and its per-slot rules, which
// pools/text/ja.ts sets out: "{3}{2}で{0}は{1}と{4}{5}。最終的に、{6}で終わった。"
// — slot 3 joined straight onto slot 2, slot 2 a bare place (the template
// adds で), slot 4 a て-form, slot 5 ending the sentence, slot 6 a noun phrase.
// Numbers are written in kanji, as the base pools write them. Slot 4 opens
// with an adverbial or a quote (ゼロから, とりあえず, 「…」と …), never a bare
// noun: after the template's と a noun reads as "{1} and …".
//
// Adapted, not translated (B-36), in a Japanese team's words: 本番 and 本番障害
// (production, an outage), 朝会 (the daily stand-up), リリース, デモ, スプリント,
// バックログ, ロールバック, 技術的負債, PM, DBA, バイブコーダー, AIエージェント.
// Local jokes: 自信だけは満々 (confident, if nothing else), ガントチャートが命,
// とりあえず (the reflex reboot: every plug out and back in), 書類上は (on
// paper, for "officially"), 十倍エンジニア, 職務経歴書が映える, and «バグではなく
// 仕様です»: the bug is promoted to 仕様. The neuroslop fixer is a 修理屋 worn out
// by AIの後始末 (cleaning up after the AI).
// For the reviewer: 艦隊司令 or 艦長 for the captain; タダ (colloquial "free").

import type { PoolTextMap } from '../../../pools/schema.js';

export const ja: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': '何でも疑ってかかるDBA',
  'who.dev-junior-programmer': '自信だけは満々な新人プログラマー',
  'who.dev-senior-developer': '完全に燃え尽きたベテランエンジニア',
  'who.dev-team-leader': '底抜けに楽観的なチームリーダー',
  'who.dev-project-manager': 'ガントチャートが命のPM',

  // ── 1 · withWhom — the template adds と ─────────────────────────────────
  'with.dev-software-tester': '嬉々としてシステムを壊すテスター',
  'with.dev-infrastructure-architect': '箱しか描かないインフラアーキテクト',
  'with.dev-vibe-coder': '裸足のバイブコーダー',
  'with.dev-ai-fleet-captain': 'AIエージェント四十体を同時に回す艦隊司令',
  'with.dev-neuroslop-fixer': 'AIの後始末に疲れ果てた修理屋',

  // ── 2 · where — bare place, the template adds で ────────────────────────
  'where.dev-open-plan-office': '騒がしいオープンオフィス',
  'where.dev-server-room': '凍えるほど寒いサーバールーム',
  'where.dev-meeting-room': '永遠に終わらない朝会',
  'where.dev-home-office': '書類上はホームオフィスの食卓',
  'where.dev-hackathon': '夜通しのハッカソン会場',

  // ── 3 · when — joined straight onto slot 2 ──────────────────────────────
  'when.dev-friday-release': '金曜夕方五時のリリース直前に',
  'when.dev-outage': '本番障害の真っ只中に',
  'when.dev-before-the-demo': '大事なデモの五分前に',
  'when.dev-ai-down': 'AIアシスタントが落ちた日に',
  'when.dev-sprint-end': 'スプリント最終日に',

  // ── 4 · did — て-form ────────────────────────────────────────────────────
  'did.dev-arguing-with-chatbot': '「自分のバグは自分で直せ」とAIに詰め寄って',
  'did.dev-rewrite': 'ゼロからシステム全体を二回も書き直して',
  'did.dev-green-tests': '全部通るのに何も検証しないテストを四千本も生成して',
  'did.dev-off-and-on': 'とりあえず全部のコンセントを抜いて挿し直して',
  'did.dev-boxes-and-arrows': 'わざわざ次の会議の段取りを決める会議を開いて',

  // ── 5 · why — ends the sentence ─────────────────────────────────────────
  'why.dev-ten-x': '噂の十倍エンジニアになろうとした',
  'why.dev-ai-said-so': 'AIが天才的なアイデアだと褒めたからだ',
  'why.dev-tech-debt': 'ついに技術的負債を完済しようとした',
  'why.dev-resume': '職務経歴書に書けば映えるからだ',
  'why.dev-pizza': 'タダのピザとステッカー一枚のためだった',

  // ── 6 · ending — noun phrase before «で終わった» ────────────────────────
  'end.dev-coffee-machine': 'コーヒーマシンを道連れにした本番ダウン',
  'end.dev-ai-on-holiday': 'プロジェクトを乗っ取って休暇に出かけたAI',
  'end.dev-bug-trophy': '仕様に昇格して賞まで取ったバグ',
  'end.dev-rollback': '先週の火曜日までの全面ロールバック',
  'end.dev-backlog-tower': 'ビルより高く積み上がったバックログ',
};
