// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Hebrew display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-he-review — machine-translated stub awaiting native Hebrew review per CONTRIBUTING.md.
//
// Authored against the Hebrew template (../../../i18n/he.ts) and the per-slot
// rules pools/text/he.ts sets out:
//   "{0} {1} היו {2} {3}. הם {4} {5}. בסוף {6}."
// 0 is a bare subject noun phrase; 1 carries its own ו, attached to its first
// word; 2 is a place with its own preposition and 3 a time phrase, both after
// «היו»; 4 is a 3rd-person plural past verb phrase after «הם»; 5 brings its
// own connective (כדי, כי, בשביל); 6 is a full clause after «בסוף». Numbers are
// words; the geresh is ׳ (U+05F3), as in the base pool; no direction marks.
//
// For the reviewer: Israeli high-tech Hebrew, loanwords and all — באג, פיצ׳ר,
// ספרינט, באקלוג, ריליס, פרודקשן, דמו, סטנדאפ, טסטים, רולבק, טים ליד, ג׳וניור,
// סניור, QA, וייב קודר, סוכני AI, חוב טכני, «שכתבו מאפס», «מריץ» for running
// agents, «בשחיקה» for burnt-out. The Friday release became «בחמישי בחמש», the
// last afternoon of the Israeli work week. "Neuroslop" is «סלופ של AI», fixed
// by a mechanic, as the picture draws him. Unsure: «ווייב קודר» (the
// conjunction before וייב) and «מנהל דאטה בייס» against a bare «DBA».

import type { PoolTextMap } from '../../../pools/schema.js';

export const he: PoolTextMap = {
  // ── 0 · who — a bare subject noun phrase ─────────────────────────────────
  'who.dev-dba': 'מנהל דאטה בייס פרנואיד',
  'who.dev-junior-programmer': 'מתכנת ג׳וניור בטוח בעצמו בטירוף',
  'who.dev-senior-developer': 'מפתח סניור בשחיקה מלאה',
  'who.dev-team-leader': 'טים ליד אופטימי בלי סוף',
  'who.dev-project-manager': 'מנהל פרויקטים שמכור לתרשימי גאנט',

  // ── 1 · withWhom — its own leading ו, attached ───────────────────────────
  'with.dev-software-tester': 'ובודק QA שנהנה לשבור הכל',
  'with.dev-infrastructure-architect': 'וארכיטקט תשתיות שרק מצייר ריבועים',
  'with.dev-vibe-coder': 'ווייב קודר יחף',
  'with.dev-ai-fleet-captain': 'וקפטן שמריץ צי של ארבעים סוכני AI',
  'with.dev-neuroslop-fixer': 'ומכונאי מותש שמתקן סלופ של AI',

  // ── 2 · where — its own preposition, after «היו» ─────────────────────────
  'where.dev-open-plan-office': 'במשרד אופן ספייס רועש',
  'where.dev-server-room': 'בחדר שרתים מקפיא',
  'where.dev-meeting-room': 'בסטנדאפ יומי שלא נגמר אף פעם',
  'where.dev-home-office': 'ליד שולחן מטבח שהוכרז רשמית כמשרד ביתי',
  'where.dev-hackathon': 'בהאקתון שנמשך כל הלילה',

  // ── 3 · when — a time phrase closing the first sentence ──────────────────
  'when.dev-friday-release': 'בחמישי בחמש, רגע לפני הריליס',
  'when.dev-outage': 'באמצע נפילה בפרודקשן',
  'when.dev-before-the-demo': 'חמש דקות לפני הדמו הגדול',
  'when.dev-ai-down': 'ביום שבו עוזר ה-AI קרס',
  'when.dev-sprint-end': 'ביום האחרון של הספרינט',

  // ── 4 · did — 3rd-person plural past, after «הם» ─────────────────────────
  'did.dev-arguing-with-chatbot': 'ביקשו מה-AI לתקן את הבאג שה-AI עצמו כתב',
  'did.dev-rewrite': 'שכתבו פעמיים את כל המערכת מאפס',
  'did.dev-green-tests': 'ייצרו ארבעת אלפים טסטים שכולם עברו ולא בדקו כלום',
  'did.dev-off-and-on': 'כיבו והדליקו הכל מחדש',
  'did.dev-boxes-and-arrows': 'ערכו פגישה לתכנון הפגישה הבאה',

  // ── 5 · why — its own leading connective ─────────────────────────────────
  'why.dev-ten-x': 'כדי להיות פרודוקטיביים פי עשרה',
  'why.dev-ai-said-so': 'כי ה-AI אמר שזה רעיון גאוני',
  'why.dev-tech-debt': 'כדי לסגור סוף סוף את החוב הטכני',
  'why.dev-resume': 'כדי שזה ייראה מעולה בקורות החיים',
  'why.dev-pizza': 'בשביל פיצה חינם ומדבקה',

  // ── 6 · ending — a full clause, after «בסוף» ─────────────────────────────
  'end.dev-coffee-machine': 'הפרודקשן נפל ולקח איתו את מכונת הקפה',
  'end.dev-ai-on-holiday': 'ה-AI השתלט על הפרויקט ויצא לחופשה',
  'end.dev-bug-trophy': 'הבאג הפך לפיצ׳ר וזכה בפרס',
  'end.dev-rollback': 'הכל חזר ברולבק לשלישי שעבר',
  'end.dev-backlog-tower': 'הבאקלוג נהיה גבוה יותר מהבניין',
};
