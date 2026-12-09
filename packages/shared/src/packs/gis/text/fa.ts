// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Persian display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-fa-review — machine-translated stub awaiting native Persian review per CONTRIBUTING.md.
//
// Authored against the Persian template (../../../i18n/fa.ts) and the per-slot
// rules pools/text/fa.ts sets out:
//   "{3}، {0} {1} {2} {4}، {5}. آخرش {6}."
// The time opens the sentence; 0 is the subject («یک …»); 1 opens with «با» and
// joins it, so slot 4 agrees with both; 2 carries its own place word; 4 is
// object + simple past in the 3rd person plural (-ند) and closes the clause; 5
// follows a comma with its own connective (تا، چون، به خاطر); 6 is a full clause
// after «آخرش». Numbers are words; Persian ی and ک, ZWNJ, ezafe «ـهٔ»; no
// direction marks.
//
// For the reviewer: surveying Persian — نقشه‌بردار (surveyor), پروانه‌دار
// (licensed), شاخص (levelling staff), میخ نقشه‌برداری (pegs), دیتوم، سیستم
// تصویر (projection), کاداستر، دیجیتایز، پلاتر، هیت‌مپ، زوم. The trig station is
// «پیلار ژئودزی» — unsure; «نقطهٔ ژئودزی» would be the plainer word. Places:
// کوه‌های آبی، بندر سیدنی، برهوت استرالیا (the outback)، نیو ساوت ولز; gum trees
// are اکالیپتوس; January stays «ژانویه» (mid-winter at home, which keeps the
// joke). The pedantic engineer «مو را از ماست می‌کشید»; the sausage sizzle is
// «سوسیس کبابی لای نان»; the lumpy Earth is «پر از دست‌انداز». The Earth-potato
// pun survives (زمین / سیب‌زمینی).

import type { PoolTextMap } from '../../../pools/schema.js';

export const fa: PoolTextMap = {
  // ── 0 · who — the subject noun phrase ────────────────────────────────────
  'who.gis-cartographer': 'یک نقشه‌کش کمال‌گرا',
  'who.gis-surveyor': 'یک نقشه‌بردار آفتاب‌سوخته',
  'who.gis-spatial-analyst': 'یک تحلیلگر مکانی که شب‌ها خواب هیت‌مپ می‌دید',
  'who.gis-cadastral-engineer': 'یک مهندس کاداستر که مو را از ماست می‌کشید',
  'who.gis-geodesist': 'یک دانشمند ژئودزی که می‌دانست زمین سیب‌زمینی است',

  // ── 1 · withWhom — opens with «با»; slot 4 agrees with both actors ───────
  'with.gis-specialist': 'با یک کارشناس GIS که چهل و هفت لایه را روشن کرده بود',
  'with.gis-registered-official': 'با یک نقشه‌بردار پروانه‌دار که مهرش خیلی رسمی بود',
  'with.gis-survey-technician': 'با یک تکنسین نقشه‌برداری که از هفت صبح شاخص دستش بود',
  'with.gis-imagery-expert': 'با یک متخصص تصاویر ماهواره‌ای که زیادی زوم کرده بود',
  'with.gis-kangaroo': 'با یک کانگورو که مدام میخ‌های نقشه‌برداری را کش می‌رفت',

  // ── 2 · where — its own place word ───────────────────────────────────────
  'where.gis-blue-mountains': 'لب پرتگاهی در کوه‌های آبی',
  'where.gis-map-archive': 'توی یک زیرزمین خاک‌گرفته پر از نقشه‌های کاغذی قدیمی',
  'where.gis-outback': 'وسط برهوت استرالیا چهارصد کیلومتر دور از نزدیک‌ترین پیلار ژئودزی',
  'where.gis-harbour-ferry': 'روی عرشهٔ یک کشتی مسافربری وسط بندر سیدنی',
  'where.gis-paddock': 'توی چراگاه حسابی گل‌آلود کشاورزی بیچاره',

  // ── 3 · when — opens the sentence; the template adds «،» ─────────────────
  'when.gis-datum-change': 'روزی که دیتوم از GDA94 به GDA2020 عوض شد',
  'when.gis-heatwave': 'یک بعدازظهر چهل و پنج درجه‌ای در ماه ژانویه',
  'when.gis-satellite-pass': 'وقتی ماهواره داشت از بالای سر رد می‌شد',
  'when.gis-lodgement-deadline': 'یک ساعت مانده به مهلت تحویل نقشه',
  'when.gis-lost-signal': 'همان لحظه که GPS سیگنالش را از دست داد',

  // ── 4 · did — object + simple past, 3rd person plural (-ند) ──────────────
  'did.gis-measuring': 'همان یک مرز را یازده بار اندازه گرفتند',
  'did.gis-digitising': 'تک‌تک درخت‌های اکالیپتوس ایالت را با دست دیجیتایز کردند',
  'did.gis-drone': 'پهپادشان را مستقیم به تنها درخت آن دور و بر زدند',
  'did.gis-projection': 'تا غروب آفتاب سر سیستم تصویر نقشه جر و بحث کردند',
  'did.gis-hammering-peg': 'یک میخ چوبی را درست جای اشتباه کوبیدند',

  // ── 5 · why — after the verb and «،»; its own connective ─────────────────
  'why.gis-centre-of-nsw': 'تا مرکز واقعی نیو ساوت ولز را پیدا کنند',
  'why.gis-two-millimetres': 'چون یکی از مرزها دو میلی‌متر خطا داشت',
  'why.gis-map-matches-ground': 'تا بالاخره نقشه با زمین جور دربیاید',
  'why.gis-sausage-sizzle': 'به خاطر یک نوشیدنی خنک و سوسیس کبابی لای نان',
  'why.gis-lumpy-earth': 'تا ثابت کنند زمین پر از دست‌انداز است',

  // ── 6 · ending — a full clause after «آخرش» ──────────────────────────────
  'end.gis-long-map': 'پلاتر نقشه‌ای به طول چهل متر چاپ کرد',
  'end.gis-house-on-boundary': 'معلوم شد نصف خانهٔ خودشان توی زمین همسایه است',
  'end.gis-trig-monument': 'پیلار قدیمی ژئودزی به پاس سال‌ها خدمت مدال گرفت',
  'end.gis-barbecue-photos': 'پهپاد با عکس‌هایی از باربیکیوی یک غریبه برگشت',
  'end.gis-ocean-gps': 'GPS اصرار داشت که وسط اقیانوس آرام هستند',
};
