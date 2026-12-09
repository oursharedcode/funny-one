// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Yoruba display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-yo-review — machine-translated stub awaiting native Yoruba review per CONTRIBUTING.md.
//
// Authored against the base Yoruba template and its per-slot rules, which
// pools/text/yo.ts sets out: "{3}, {0} àti {1} wà {2}. Wọ́n {4} {5}.
// Níkẹyìn, {6}." — slot 3 opens the story, slot 2 with its own locative, slot
// 4 a bare verb phrase after «Wọ́n», slot 5 opening with láti / nítorí / kí,
// slot 6 a full clause. Every tone is marked, and every text is NFC: a toned
// ẹ or ọ is the precomposed dot-below letter plus a combining U+0301 or
// U+0300, so U+0323 never appears, and «ń» «ǹ» are precomposed. Numbers are
// words (ẹgbẹ̀rún mẹ́rin, ogójì, ìlọ́po mẹ́wàá), as in the base pools. No
// lead ends on a bare noun that the template's «àti» would seem to extend
// («kò fọkàn tán ẹnikẹ́ni àti …», «láìsí àtẹ Gantt àti …»); each closes on a
// verb or adverb instead («tí ìfura kò jẹ́ kó sùn», «tó ń lá àtẹ Gantt lálàá»).
//
// For the native reviewer: Yoruba where it has the word (olùṣètò kọ̀ǹpútà,
// alákòóso, olùdánwò, ìpàdé, ìdánwò, gbèsè ìmọ̀ ẹ̀rọ for technical debt,
// àbùdá for the feature, àfihàn for the demo, ìtújáde for the release, aṣojú
// for the AI agents), and the loan the trade says where it has none (AI, CV,
// dátà, sẹ́fà, kóòdù, písà, sítíkà). The bug is «kòkòrò», which the beetle
// trophy of its ending draws. Described, not borrowed: the vibe coder (a
// barefoot youth who codes «bí ọkàn rẹ̀ ṣe wí»), the hackathon («ìdíje kóòdù
// òru mọ́jú»), the sprint («eré ìje iṣẹ́ ọlọ́sẹ̀ méjì»), the stand-up («ìpàdé
// ìdúró ojoojúmọ́»), the backlog (the «òkìtì iṣẹ́ tó kù», the paper tower of
// its picture). The fleet manager is an «ọ̀gágun», the commander the picture
// draws as a captain; the neuroslop fixer an «atúnṣe pàǹtí AI». Unsure: the
// spellings «sẹ́fà», «kóòdù», «písà», «kọfí»; «tan» (mid tone) for "switch on";
// and whether «vibe coder» itself, as Lagos says it, beats the description.

import type { PoolTextMap } from '../../../pools/schema.js';

export const yo: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': 'alákòóso dátà kan tí ìfura kò jẹ́ kó sùn',
  'who.dev-junior-programmer': 'olùṣètò kọ̀ǹpútà ọ̀dọ́ kan tó dá ara rẹ̀ lójú ju bó ṣe yẹ lọ',
  'who.dev-senior-developer': 'olùṣètò kọ̀ǹpútà àgbà kan tí iṣẹ́ ti sú',
  'who.dev-team-leader': 'olórí ẹgbẹ́ kan tí ìrètí rẹ̀ kò lópin',
  'who.dev-project-manager': 'alákòóso iṣẹ́ àkànṣe kan tó ń lá àtẹ Gantt lálàá',

  // ── 1 · withWhom — the template supplies «àti» ───────────────────────────
  'with.dev-software-tester': 'olùdánwò kan tó ń fi ìdùnnú fọ́ gbogbo nǹkan',
  'with.dev-infrastructure-architect': 'ayàwòrán ètò ìpìlẹ̀ kan tí kì í ya ohunkóhun àfi àpótí',
  'with.dev-vibe-coder': 'ọ̀dọ́ kan tí kò wọ bàtà, tó ń kọ kóòdù bí ọkàn rẹ̀ ṣe wí',
  'with.dev-ai-fleet-captain': 'ọ̀gágun AI kan tó ń darí ogójì aṣojú lẹ́ẹ̀kan náà',
  'with.dev-neuroslop-fixer': 'atúnṣe pàǹtí AI kan tí àárẹ̀ ti mú',

  // ── 2 · where — its own locative ─────────────────────────────────────────
  'where.dev-open-plan-office': 'nínú ọ́fíìsì aláriwo kan tí kò ní ògiri ìpínyà',
  'where.dev-server-room': 'nínú yàrá sẹ́fà kan tó tutù bí yìnyín',
  'where.dev-meeting-room': 'níbi ìpàdé ìdúró ojoojúmọ́ tí kò parí láé',
  'where.dev-home-office': 'níbi tábìlì ilé ìdáná tí wọ́n sọ di ọ́fíìsì lábẹ́ òfin',
  'where.dev-hackathon': 'níbi ìdíje kóòdù òru mọ́jú',

  // ── 3 · when — opens the story ───────────────────────────────────────────
  'when.dev-friday-release': 'ní aago márùn-ún ìrọ̀lẹ́ Ọjọ́ Ẹtì, gẹ́rẹ́ ṣáájú ìtújáde',
  'when.dev-outage': 'nígbà tí ètò àwọn oníbàárà wó lulẹ̀',
  'when.dev-before-the-demo': 'ìṣẹ́jú márùn-ún ṣáájú àfihàn ńlá náà',
  'when.dev-ai-down': 'ní ọjọ́ tí olùrànlọ́wọ́ AI dákẹ́ jẹ́ẹ́',
  'when.dev-sprint-end': 'ní ọjọ́ ìkẹyìn eré ìje iṣẹ́ ọlọ́sẹ̀ méjì',

  // ── 4 · did — bare verb phrase after «Wọ́n» ──────────────────────────────
  'did.dev-arguing-with-chatbot': 'ní kí AI tún kòkòrò tí AI fúnra rẹ̀ kọ ṣe',
  'did.dev-rewrite': 'tún gbogbo ètò náà kọ láti òdo, lẹ́ẹ̀mejì',
  'did.dev-green-tests': 'ṣẹ̀dá ìdánwò ẹgbẹ̀rún mẹ́rin tó yege pátá, tí kò dán nǹkan kan wò',
  'did.dev-off-and-on': 'pa gbogbo ẹ̀rọ, wọ́n sì tún tan wọ́n',
  'did.dev-boxes-and-arrows': 'ṣe ìpàdé kan nípa ìpàdé tó kàn',

  // ── 5 · why — opens with láti / nítorí / kí ──────────────────────────────
  'why.dev-ten-x': 'láti di òṣìṣẹ́ ìlọ́po mẹ́wàá',
  'why.dev-ai-said-so': 'nítorí pé AI sọ pé èrò àgbàyanu ni',
  'why.dev-tech-debt': 'láti san gbèsè ìmọ̀ ẹ̀rọ tí wọ́n ti jẹ tipẹ́',
  'why.dev-resume': 'kí CV wọn lè rẹwà',
  'why.dev-pizza': 'nítorí písà ọ̀fẹ́ àti sítíkà kan',

  // ── 6 · ending — full clause ─────────────────────────────────────────────
  'end.dev-coffee-machine': 'gbogbo ètò wó lulẹ̀, ó sì kó ẹ̀rọ kọfí lọ pẹ̀lú rẹ̀',
  'end.dev-ai-on-holiday': 'AI gba iṣẹ́ àkànṣe náà, ó sì lọ sí ìsinmi',
  'end.dev-bug-trophy': 'kòkòrò náà di àbùdá tuntun, ó sì gba àmì ẹ̀yẹ',
  'end.dev-rollback': 'ohun gbogbo padà sí bó ṣe wà ní Ọjọ́ Ìṣẹ́gun tó kọjá',
  'end.dev-backlog-tower': 'òkìtì iṣẹ́ tó kù ga ju ilé ọ́fíìsì náà lọ',
};
