// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Hebrew display texts (B-36), machine-drafted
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
// For the reviewer: surveying Hebrew — מודד מוסמך (the licensed surveyor who
// signs plans), מירה (levelling staff), יתדות מדידה (pegs), נקודת טריג and
// עמוד הטריג (as hikers call the trig pillars), דאטום, היטלי מפה, דיגיטציה,
// פלוטר, זום, and the plan lodged as «הגשת מפת המדידה», no office named. Places:
// ההרים הכחולים, נמל סידני, האאוטבק, ניו סאות׳ ויילס; gum trees are אקליפטוס;
// the 45-degree afternoon is «ארבעים וחמש מעלות בצל», as Israelis say heat; the
// sausage sizzle is «נקניקייה על האש» and the stranger's barbecue a מנגל. The
// Earth-potato pun survives (כדור הארץ / תפוח אדמה).

import type { PoolTextMap } from '../../../pools/schema.js';

export const he: PoolTextMap = {
  // ── 0 · who — a bare subject noun phrase ─────────────────────────────────
  'who.gis-cartographer': 'קרטוגרף פרפקציוניסט',
  'who.gis-surveyor': 'מודד עם כוויות שמש',
  'who.gis-spatial-analyst': 'אנליסט מרחבי שחולם במפות חום',
  'who.gis-cadastral-engineer': 'מהנדס קדסטר פדנטי',
  'who.gis-geodesist': 'חוקר גיאודזיה שיודע שכדור הארץ הוא תפוח אדמה',

  // ── 1 · withWhom — its own leading ו, attached ───────────────────────────
  'with.gis-specialist': 'ואיש GIS עם ארבעים ושבע שכבות דלוקות',
  'with.gis-registered-official': 'ומודד מוסמך עם חותמת רשמית מאוד',
  'with.gis-survey-technician': 'וטכנאי מדידות שמחזיק את המירה משבע בבוקר',
  'with.gis-imagery-expert': 'ומומחה צילומי לוויין שעשה זום יותר מדי',
  'with.gis-kangaroo': 'וקנגורו שלא הפסיק לסחוב יתדות מדידה',

  // ── 2 · where — its own preposition, after «היו» ─────────────────────────
  'where.gis-blue-mountains': 'על שפת צוק בהרים הכחולים',
  'where.gis-map-archive': 'במרתף מאובק מלא במפות נייר ישנות',
  'where.gis-outback': 'באאוטבק במרחק ארבע מאות קילומטר מנקודת הטריג הקרובה',
  'where.gis-harbour-ferry': 'על מעבורת שחוצה את נמל סידני',
  'where.gis-paddock': 'בשדה בוצי להפליא של איזה חוואי',

  // ── 3 · when — a time phrase closing the first sentence ──────────────────
  'when.gis-datum-change': 'ביום שבו הדאטום עבר מ-GDA94 ל-GDA2020',
  'when.gis-heatwave': 'באחר צהריים של ינואר, ארבעים וחמש מעלות בצל',
  'when.gis-satellite-pass': 'בדיוק כשהלוויין חלף מעל הראש',
  'when.gis-lodgement-deadline': 'שעה לפני הדדליין להגשת מפת המדידה',
  'when.gis-lost-signal': 'ברגע שה-GPS איבד קליטה',

  // ── 4 · did — 3rd-person plural past, after «הם» ─────────────────────────
  'did.gis-measuring': 'מדדו את אותו גבול אחת עשרה פעמים',
  'did.gis-digitising': 'עשו דיגיטציה ידנית לכל עץ אקליפטוס במדינה',
  'did.gis-drone': 'הטיסו רחפן לתוך העץ היחיד בטווח של קילומטרים',
  'did.gis-projection': 'התווכחו על היטלי מפה עד השקיעה',
  'did.gis-hammering-peg': 'תקעו יתד מדידה בדיוק במקום הלא נכון',

  // ── 5 · why — its own leading connective ─────────────────────────────────
  'why.gis-centre-of-nsw': 'כדי למצוא את המרכז האמיתי של ניו סאות׳ ויילס',
  'why.gis-two-millimetres': 'כי אחד הגבולות סטה בשני מילימטרים',
  'why.gis-map-matches-ground': 'כדי שהמפה תתאים סוף סוף לשטח',
  'why.gis-sausage-sizzle': 'בשביל משקה קר ונקניקייה על האש',
  'why.gis-lumpy-earth': 'כדי להוכיח שכדור הארץ גבשושי',

  // ── 6 · ending — a full clause, after «בסוף» ─────────────────────────────
  'end.gis-long-map': 'הפלוטר הדפיס מפה באורך ארבעים מטר',
  'end.gis-house-on-boundary': 'התברר שחצי מהבית שלהם בכלל בשטח של השכן',
  'end.gis-trig-monument': 'עמוד הטריג הוותיק קיבל מדליה על שנות שירות רבות',
  'end.gis-barbecue-photos': 'הרחפן חזר עם תמונות מהמנגל של מישהו',
  'end.gis-ocean-gps': 'ה-GPS התעקש שהם באמצע האוקיינוס השקט',
};
