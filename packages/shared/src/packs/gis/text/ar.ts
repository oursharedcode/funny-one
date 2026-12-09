// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Arabic display texts (B-36), machine-drafted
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
// For the reviewer: survey-office terms — «مساح» (surveyor), «مساح معتمد»
// (licensed), «مهندس مسح عقاري» (cadastral), «القامة المدرجة» (levelling staff),
// «أوتاد المساحة» (pegs), «نقطة تثليث» and «عمود التثليث» (trig station),
// «المرجع الجيوديسي» (datum), «إسقاطات الخرائط», «رقمنة», «البلوتر», and the
// plan lodged as «إيداع المخطط المساحي», no office named. GIS, GPS and the datum
// names stay Latin. Places as Arabic names them: «الجبال الزرقاء», «ميناء سيدني»,
// «البرية الأسترالية» (the outback), «نيو ساوث ويلز»; gum trees are «الكينا»;
// January is «يناير» (the Levant would say «كانون الثاني»); the paddock is a
// fenced pasture; the sausage sizzle a grilled-sausage sandwich. Slot 6 may
// not say "they": "their own house" became «أحدهم» (one of them), and the GPS
// puts «الفريق» in the Pacific. «بطاطا» rather than Egypt's «بطاطس».

import type { PoolTextMap } from '../../../pools/schema.js';

export const ar: PoolTextMap = {
  // ── 0 · who — indefinite, nominative, first half of the apposition ───────
  'who.gis-cartographer': 'رسام خرائط مهووس بالكمال',
  'who.gis-surveyor': 'مساح أراض أحرقته الشمس',
  'who.gis-spatial-analyst': 'محلل مكاني لا يحلم إلا بالخرائط الحرارية',
  'who.gis-cadastral-engineer': 'مهندس مسح عقاري دقيق إلى حد الإزعاج',
  'who.gis-geodesist': 'عالم جيوديسيا يعرف أن الأرض حبة بطاطا',

  // ── 1 · withWhom — indefinite; the template writes «و» onto it ───────────
  'with.gis-specialist': 'أخصائي GIS فتح سبعا وأربعين طبقة دفعة واحدة',
  'with.gis-registered-official': 'مساح معتمد يحمل ختما رسميا جدا',
  'with.gis-survey-technician': 'فني مساحة يمسك القامة المدرجة منذ السابعة صباحا',
  'with.gis-imagery-expert': 'خبير صور فضائية بالغ في تكبير الصورة',
  'with.gis-kangaroo': 'كنغر لا يكف عن سرقة أوتاد المساحة',

  // ── 2 · where — its own place word; read after slot 3 and «،» ────────────
  'where.gis-blue-mountains': 'على حافة جرف في الجبال الزرقاء',
  'where.gis-map-archive': 'في قبو مغبر مليء بالخرائط الورقية القديمة',
  'where.gis-outback': 'في البرية الأسترالية على بعد أربعمئة كيلومتر من أقرب نقطة تثليث',
  'where.gis-harbour-ferry': 'على متن عبارة تشق مياه ميناء سيدني',
  'where.gis-paddock': 'في مرعى مسيج غارق في الوحل',

  // ── 3 · when — opens the story; the template adds «،» ────────────────────
  'when.gis-datum-change': 'يوم تحول المرجع الجيوديسي من GDA94 إلى GDA2020',
  'when.gis-heatwave': 'بعد ظهر يوم من أيام يناير والحرارة خمس وأربعون درجة',
  'when.gis-satellite-pass': 'بينما كان القمر الصناعي يمر فوق المكان تماما',
  'when.gis-lodgement-deadline': 'قبل الموعد النهائي لإيداع المخطط المساحي بساعة',
  'when.gis-lost-signal': 'في اللحظة التي فقد فيها جهاز GPS إشارته',

  // ── 4 · did — a masdar with its object, after «فانهمك الفريق في» ─────────
  'did.gis-measuring': 'قياس الحد نفسه إحدى عشرة مرة',
  'did.gis-digitising': 'رقمنة كل شجرة كينا في الولاية يدويا',
  'did.gis-drone': 'توجيه طائرة مسيرة مباشرة نحو الشجرة الوحيدة على مد البصر',
  'did.gis-projection': 'الجدال حول إسقاطات الخرائط حتى غروب الشمس',
  'did.gis-hammering-peg': 'دق وتد مساحة في المكان الخاطئ تماما',

  // ── 5 · why — after «،», opens with its own connective ───────────────────
  'why.gis-centre-of-nsw': 'للعثور على المركز الحقيقي لولاية نيو ساوث ويلز',
  'why.gis-two-millimetres': 'لأن حدا انحرف بمقدار مليمترين',
  'why.gis-map-matches-ground': 'كي تطابق الخريطة الواقع على الأرض أخيرا',
  'why.gis-sausage-sizzle': 'مقابل مشروب بارد وشطيرة نقانق مشوية',
  'why.gis-lumpy-earth': 'لإثبات أن الأرض مليئة بالنتوءات',

  // ── 6 · ending — a full clause, own subject, after «وفي النهاية،» ────────
  'end.gis-long-map': 'طبع البلوتر خريطة بطول أربعين مترا',
  'end.gis-house-on-boundary': 'اكتشف أحدهم أن بيته يقع نصفه في أرض الجار',
  'end.gis-trig-monument': 'نال عمود التثليث القديم وساما تقديرا لطول خدمته',
  'end.gis-barbecue-photos': 'عادت الطائرة المسيرة بصور حفلة شواء عند الجيران',
  'end.gis-ocean-gps': 'أصر جهاز GPS على أن الفريق في وسط المحيط الهادئ',
};
