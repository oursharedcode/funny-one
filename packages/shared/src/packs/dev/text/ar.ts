// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Arabic display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-ar-review — machine-translated stub awaiting native Arabic review per CONTRIBUTING.md.
//
// Authored against the Arabic template (../../../i18n/ar.ts) and the per-slot
// rules pools/text/ar.ts sets out:
//   "{3}، {2}، اجتمع فريق عجيب: {0} و{1}. فانهمك الفريق في {4}، {5}. وفي النهاية، {6}."
// The masculine singular «فريق» is the subject of every verb, so nothing outside
// the slots refers to the actors: 0 and 1 are indefinite noun phrases (the
// template writes «و» onto 1), 3 and 2 open the story with their own time and
// place words, 4 is a masdar with its object, 5 opens with its own connective,
// 6 is a full clause with its own subject, never "they". Numbers are words;
// Arabic ي and ك; no tashkeel, tatweel or direction marks.
//
// For the reviewer: MSA, with the loanwords Arab developers really use where
// MSA has no everyday word («جونيور», «سينيور», «تيم ليدر», «فايب كودر»,
// «ستاند أب», «ديمو», «سبرنت», «هاكاثون») and MSA terms where they are current
// («بيئة الإنتاج» for production, «الخطأ البرمجي» for the bug, «الدين التقني»,
// «وكيل ذكاء اصطناعي» for an agent). «تيم ليدر», not «قائد فريق», which would
// echo the template's «فريق عجيب»; «مهندس اختبار», not «مختبر», which reads as
// "laboratory". "Neuroslop" has no settled Arabic word: its fixer is a
// maintenance technician patching AI code («يرقع», as in «ترقيع الكود»). Friday
// is a weekend day in much of the Arab world, so "five on a Friday" became the
// last hour of the work week. The beetle trophy's pun on "bug" is English only;
// the text keeps the meme (the bug became a feature).

import type { PoolTextMap } from '../../../pools/schema.js';

export const ar: PoolTextMap = {
  // ── 0 · who — indefinite, nominative, first half of the apposition ───────
  'who.dev-dba': 'مدير قواعد بيانات مصاب بجنون الارتياب',
  'who.dev-junior-programmer': 'مبرمج جونيور واثق من نفسه إلى حد مرعب',
  'who.dev-senior-developer': 'مطور سينيور محترق وظيفيا',
  'who.dev-team-leader': 'تيم ليدر متفائل بلا حدود',
  'who.dev-project-manager': 'مدير مشروع مدمن على مخططات غانت',

  // ── 1 · withWhom — indefinite; the template writes «و» onto it ───────────
  'with.dev-software-tester': 'مهندس اختبار يستمتع بتكسير كل شيء',
  'with.dev-infrastructure-architect': 'معماري بنية تحتية لا يرسم إلا المربعات',
  'with.dev-vibe-coder': 'فايب كودر حافي القدمين',
  'with.dev-ai-fleet-captain': 'قبطان أسطول يدير أربعين وكيل ذكاء اصطناعي',
  'with.dev-neuroslop-fixer': 'فني صيانة منهك يرقع كود الذكاء الاصطناعي',

  // ── 2 · where — its own place word; read after slot 3 and «،» ────────────
  'where.dev-open-plan-office': 'في مكتب مفتوح صاخب',
  'where.dev-server-room': 'في غرفة خوادم باردة كالثلاجة',
  'where.dev-meeting-room': 'في ستاند أب يومي لم ينته أبدا',
  'where.dev-home-office': 'على طاولة مطبخ صارت رسميا مكتبا منزليا',
  'where.dev-hackathon': 'في هاكاثون يمتد طوال الليل',

  // ── 3 · when — opens the story; the template adds «،» ────────────────────
  'when.dev-friday-release': 'في آخر ساعة من أسبوع العمل، قبيل الإصدار مباشرة',
  'when.dev-outage': 'وسط انهيار شامل لبيئة الإنتاج',
  'when.dev-before-the-demo': 'قبل الديمو الكبير بخمس دقائق',
  'when.dev-ai-down': 'في اليوم الذي تعطل فيه مساعد الذكاء الاصطناعي',
  'when.dev-sprint-end': 'في آخر يوم من السبرنت',

  // ── 4 · did — a masdar with its object, after «فانهمك الفريق في» ─────────
  'did.dev-arguing-with-chatbot': 'مطالبة الذكاء الاصطناعي بإصلاح الخطأ البرمجي الذي كتبه بنفسه',
  'did.dev-rewrite': 'إعادة كتابة النظام كله من الصفر مرتين',
  'did.dev-green-tests': 'توليد أربعة آلاف اختبار نجحت كلها ولم تختبر شيئا',
  'did.dev-off-and-on': 'إطفاء كل شيء وتشغيله من جديد',
  'did.dev-boxes-and-arrows': 'عقد اجتماع لتخطيط الاجتماع التالي',

  // ── 5 · why — after «،», opens with its own connective ───────────────────
  'why.dev-ten-x': 'لرفع الإنتاجية عشرة أضعاف',
  'why.dev-ai-said-so': 'لأن الذكاء الاصطناعي قال إنها فكرة عبقرية',
  'why.dev-tech-debt': 'لسداد الدين التقني أخيرا',
  'why.dev-resume': 'لتلميع السيرة الذاتية',
  'why.dev-pizza': 'مقابل بيتزا مجانية وملصق',

  // ── 6 · ending — a full clause, own subject, after «وفي النهاية،» ────────
  'end.dev-coffee-machine': 'تعطلت بيئة الإنتاج وأخذت معها آلة القهوة',
  'end.dev-ai-on-holiday': 'استولى الذكاء الاصطناعي على المشروع ثم ذهب في إجازة',
  'end.dev-bug-trophy': 'تحول الخطأ البرمجي إلى ميزة وفاز بجائزة',
  'end.dev-rollback': 'عاد كل شيء إلى نسخة يوم الثلاثاء الماضي',
  'end.dev-backlog-tower': 'تراكمت المهام المؤجلة حتى صارت أعلى من المبنى',
};
