// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Korean display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-ko-review — machine-translated stub awaiting native Korean review per CONTRIBUTING.md.
//
// Authored against the base Korean template and its per-slot rules, which
// pools/text/ko.ts sets out: "{3} {2}에서 {0}이(가) {1}와(과) {4} {5}. 결국,
// {6}(으)로 끝났다." — slots 0, 1 and 2 bare nouns (the template adds the
// particles), slot 4 a connective «-고» form, slot 5 the closing predicate
// («-려고 했다», «-기 때문이다»), slot 6 a noun phrase. Numbers are written in
// Hangul, as the base pools write them. Slot 4 opens with an adverb (온종일,
// 처음부터, 일단, 굳이 …), never a bare noun: after the template's 와(과) a
// noun reads as "{1} and …" («…와(과) AI가 짠» as "{1} and the AI wrote").
//
// Adapted, not translated (B-36), in a Korean team's words: 배포 (release),
// 운영 서버 장애 (a production outage), 스탠드업 미팅, 스프린트, 데모, 롤백,
// 백로그, 기술 부채, PM, DBA, 바이브 코더, AI 에이전트, 짜다 (to write code).
// Local jokes: 근자감 (근거 없는 자신감, groundless confidence), 번아웃, 무한
// 긍정, «~에 진심인» (dead serious about), 먹통 (gone dead, of the assistant),
// 뒤치다꺼리 (cleaning up after someone: the neuroslop fixer's job), 이력서에 한
// 줄, and «버그가 아니라 기능입니다»: the bug is promoted to a feature.
// For the reviewer: 근자감 is slang a non-developer may not know; 함대 사령관
// or 함장 for the captain.

import type { PoolTextMap } from '../../../pools/schema.js';

export const ko: PoolTextMap = {
  // ── 0 · who — bare noun ──────────────────────────────────────────────────
  'who.dev-dba': '의심병에 걸린 DBA',
  'who.dev-junior-programmer': '근자감 넘치는 주니어 개발자',
  'who.dev-senior-developer': '번아웃이 온 시니어 개발자',
  'who.dev-team-leader': '무한 긍정 마인드의 팀장',
  'who.dev-project-manager': '간트 차트에 집착하는 PM',

  // ── 1 · withWhom — bare noun ─────────────────────────────────────────────
  'with.dev-software-tester': '시스템 부수기에 진심인 테스터',
  'with.dev-infrastructure-architect': '네모 박스만 그리는 인프라 아키텍트',
  'with.dev-vibe-coder': '맨발의 바이브 코더',
  'with.dev-ai-fleet-captain': '에이전트 마흔 개를 동시에 돌리는 AI 함대 사령관',
  'with.dev-neuroslop-fixer': 'AI 뒤치다꺼리에 지쳐 버린 수리공',

  // ── 2 · where — bare noun, the template adds 에서 ─────────────────────────
  'where.dev-open-plan-office': '시끄러운 개방형 사무실',
  'where.dev-server-room': '얼어붙을 듯 추운 서버실',
  'where.dev-meeting-room': '끝날 줄 모르는 스탠드업 미팅',
  'where.dev-home-office': '공식적으로 홈 오피스가 된 부엌 식탁',
  'where.dev-hackathon': '밤샘 해커톤 현장',

  // ── 3 · when ─────────────────────────────────────────────────────────────
  'when.dev-friday-release': '금요일 오후 다섯 시, 배포 직전에',
  'when.dev-outage': '운영 서버 장애가 한창일 때',
  'when.dev-before-the-demo': '중요한 데모 오 분 전에',
  'when.dev-ai-down': 'AI 어시스턴트가 먹통이 된 날에',
  'when.dev-sprint-end': '스프린트 마지막 날에',

  // ── 4 · did — connective «-고» ───────────────────────────────────────────
  'did.dev-arguing-with-chatbot': '온종일 AI한테 네가 짠 버그는 네가 고치라고 따지고',
  'did.dev-rewrite': '처음부터 시스템 전체를 두 번이나 다시 짜고',
  'did.dev-green-tests': '전부 통과하지만 아무것도 검증 안 하는 테스트를 사천 개나 만들고',
  'did.dev-off-and-on': '일단 플러그란 플러그는 몽땅 뽑았다가 다시 꽂고',
  'did.dev-boxes-and-arrows': '굳이 다음 회의를 계획하는 회의를 열고',

  // ── 5 · why — closing predicate ──────────────────────────────────────────
  'why.dev-ten-x': '생산성을 열 배로 끌어올리려고 했다',
  'why.dev-ai-said-so': 'AI가 기막힌 아이디어라고 했기 때문이다',
  'why.dev-tech-debt': '드디어 기술 부채를 다 갚으려고 했다',
  'why.dev-resume': '이력서에 멋진 한 줄을 넣으려고 했다',
  'why.dev-pizza': '공짜 피자와 스티커 한 장을 노렸다',

  // ── 6 · ending — noun phrase before «(으)로 끝났다» ──────────────────────
  'end.dev-coffee-machine': '커피 머신까지 데리고 뻗어 버린 운영 서버',
  'end.dev-ai-on-holiday': '프로젝트를 장악하고 휴가를 떠난 AI',
  'end.dev-bug-trophy': '기능으로 승격돼 상까지 받은 버그',
  'end.dev-rollback': '지난주 화요일로 돌아간 전면 롤백',
  'end.dev-backlog-tower': '건물보다 높이 쌓인 백로그',
};
