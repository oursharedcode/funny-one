// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Swahili display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-sw-review — machine-translated stub awaiting native Swahili review per CONTRIBUTING.md.
//
// Authored against the base Swahili template and its per-slot rules, which
// pools/text/sw.ts sets out: "{0} na {1} walikuwa {2} {3}. Kisha {4} {5}.
// Mwishowe, {6}." — slot 0's modifiers in class 1/2 agreement, slot 1 with no
// "pamoja na", slot 2 with its own locative, slot 3 a time phrase, slot 4 a
// wali- verb, slot 5 opening with ili / kwa sababu / kwa ajili ya, slot 6 a
// full clause. Numbers are words and clock time is Swahili time («saa kumi
// na moja jioni» = 5 pm), as in the base pools.
//
// For the native reviewer: standard Swahili where the trade has a settled
// word (msanidi programu, hifadhidata, miundombinu, seva, hitilafu for the
// bug, kipengele for the feature, deni la kiufundi, mawakala wa AI, toleo
// jipya for the release) and the English loan where East African developers
// just say it (AI, vibe coder, stand-up, sprint, hackathon, CV). The
// neuroslop fixer is a «fundi» cleaning «uchafu wa AI» (AI slop), as the
// picture draws a mechanic in coveralls; the fleet manager is a «nahodha»,
// the captain the picture draws; the backlog is the «rundo la kazi
// zilizosalia», the paper tower of its picture. "10x" is «mara kumi zaidi».
// Slot 4 avoids «kisha», which the template says just before it, and no lead
// ends on a noun that the template's «na» would seem to extend («aliyepagawa
// na chati za Gantt na …»): each closes on an adverb («kupita kiasi», «kila
// mahali»). Unsure: «mjaribu programu» for a software tester, «kikao cha
// stand-up» (or «mkutano wa kusimama»), and whether «AI» or «akili bandia»
// reads better to players.

import type { PoolTextMap } from '../../../pools/schema.js';

export const sw: PoolTextMap = {
  // ── 0 · who — class 1/2 agreement ────────────────────────────────────────
  'who.dev-dba': 'msimamizi wa hifadhidata anayeona hatari kila mahali',
  'who.dev-junior-programmer': 'msanidi programu chipukizi anayejiamini kupindukia',
  'who.dev-senior-developer': 'msanidi programu mkongwe aliyechoka hoi',
  'who.dev-team-leader': 'kiongozi wa timu mwenye matumaini yasiyoisha',
  'who.dev-project-manager': 'meneja wa mradi anayezipenda chati za Gantt kupita kiasi',

  // ── 1 · withWhom — the template supplies "na" ────────────────────────────
  'with.dev-software-tester': 'mjaribu programu anayefurahia kuvunja vitu',
  'with.dev-infrastructure-architect': 'msanifu wa miundombinu anayechora visanduku tu',
  'with.dev-vibe-coder': 'vibe coder wa miguu peku',
  'with.dev-ai-fleet-captain': 'nahodha wa kikosi cha AI chenye mawakala arobaini kazini',
  'with.dev-neuroslop-fixer': 'fundi aliyechoka anayesafisha uchafu wa AI',

  // ── 2 · where — its own locative ─────────────────────────────────────────
  'where.dev-open-plan-office': 'katika ofisi ya wazi yenye kelele',
  'where.dev-server-room': 'ndani ya chumba cha seva chenye baridi kali',
  'where.dev-meeting-room': 'kwenye kikao cha stand-up kisichoisha',
  'where.dev-home-office': 'kwenye meza ya jikoni iliyotangazwa rasmi kuwa ofisi ya nyumbani',
  'where.dev-hackathon': 'kwenye hackathon ya usiku kucha',

  // ── 3 · when — after slot 2 ──────────────────────────────────────────────
  'when.dev-friday-release': 'saa kumi na moja jioni ya Ijumaa, kabla tu ya kuzindua toleo jipya',
  'when.dev-outage': 'katikati ya hitilafu iliyoangusha huduma zote',
  'when.dev-before-the-demo': 'dakika tano kabla ya onyesho kubwa la mfumo mpya',
  'when.dev-ai-down': 'siku msaidizi wa AI alipozimika ghafla',
  'when.dev-sprint-end': 'siku ya mwisho ya sprint',

  // ── 4 · did — wali- + verb ───────────────────────────────────────────────
  'did.dev-arguing-with-chatbot': 'waliiomba AI irekebishe hitilafu iliyoiandika yenyewe',
  'did.dev-rewrite': 'waliandika upya mfumo wote kuanzia sifuri, mara mbili',
  'did.dev-green-tests': 'walizalisha majaribio elfu nne yaliyofaulu bila kupima chochote',
  'did.dev-off-and-on': 'walizima vifaa vyote na kuviwasha tena',
  'did.dev-boxes-and-arrows': 'walifanya mkutano wa kupanga mkutano ujao',

  // ── 5 · why — opens with ili / kwa sababu / kwa ajili ya ─────────────────
  'why.dev-ten-x': 'ili wawe na tija mara kumi zaidi',
  'why.dev-ai-said-so': 'kwa sababu AI ilisema hilo ni wazo la kipaji',
  'why.dev-tech-debt': 'ili hatimaye walipe deni la kiufundi',
  'why.dev-resume': 'ili CV zao zipendeze zaidi',
  'why.dev-pizza': 'kwa ajili ya piza ya bure na kibandiko kimoja',

  // ── 6 · ending — full clause ─────────────────────────────────────────────
  'end.dev-coffee-machine': 'mfumo uliporomoka na kuiburuta mashine ya kahawa pamoja nao',
  'end.dev-ai-on-holiday': 'AI ilishika usukani wa mradi na kwenda likizo',
  'end.dev-bug-trophy': 'hitilafu iligeuka kuwa kipengele na kushinda tuzo',
  'end.dev-rollback': 'kila kitu kilirudishwa hadi Jumanne iliyopita',
  'end.dev-backlog-tower': 'rundo la kazi zilizosalia lilirefuka kuliko jengo lenyewe',
};
