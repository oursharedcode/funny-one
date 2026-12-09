// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Hindi display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-hi-review — machine-translated stub awaiting native Hindi review per CONTRIBUTING.md.
//
// Authored against the base Hindi template and its per-slot rules, which
// pools/text/hi.ts sets out: "{3}, {2} {0} {1} {5} {4}। आख़िर में {6}।" —
// slot 0 oblique and closed by «ने», slot 1 closed by «के साथ», slot 5 a
// postposition phrase closed by «के लिए» (never «क्योंकि»), slot 4 a
// transitive perfective agreeing with its own object, slot 6 a full clause;
// no text ends in punctuation. Numbers are words, as in the base pools.
// The datum names keep their digits, written «जीडीए94» the way Hindi news
// writes «जी20».
//
// For the native reviewer. Adapted, not translated, in the words an Indian
// survey or GIS office uses: सर्वेयर, लेवलिंग स्टाफ़, सर्वे का खूँटा (survey
// peg), ट्रिग स्टेशन, डेटम, लेयर, डिजिटाइज़, मैप प्रोजेक्शन, प्लॉटर, डेडलाइन.
// The settings stay Australian (ब्लू माउंटेन्स, सिडनी हार्बर, आउटबैक, न्यू
// साउथ वेल्स); the gum tree is «यूकेलिप्टस», the paddock a farmer's «बाड़ा»,
// the sausage sizzle «बारबेक्यू पर भुने सॉसेज» with a «कोल्ड ड्रिंक». An
// Indian reader expects January to be cold; «पैंतालीस डिग्री» carries the
// southern summer. Slot 5 must close with «के लिए», so "because a boundary
// was off by two millimetres" became "to fix a boundary that slipped two
// millimetres", and "so that the map would finally match the ground"
// became "to make the map match the ground for once". Unsure: «बाड़ा» (a
// stock enclosure) against «खेत» (a field) for the paddock.

import type { PoolTextMap } from '../../../pools/schema.js';

export const hi: PoolTextMap = {
  // ── 0 · who — oblique, closed by «ने» ─────────────────────────────────────
  'who.gis-cartographer': 'हर लकीर में परफ़ेक्शन ढूँढने वाले एक कार्टोग्राफ़र ने',
  'who.gis-surveyor': 'धूप से झुलसे एक सर्वेयर ने',
  'who.gis-spatial-analyst': 'सपने में भी हीटमैप देखने वाले एक स्पेशियल एनालिस्ट ने',
  'who.gis-cadastral-engineer': 'बाल की खाल निकालने वाले एक कैडस्ट्रल इंजीनियर ने',
  'who.gis-geodesist': 'धरती के आलू होने का सच जानने वाले एक जियोडेसिस्ट ने',

  // ── 1 · withWhom — closed by «के साथ» ─────────────────────────────────────
  'with.gis-specialist': 'सैंतालीस लेयर ऑन करके बैठे एक जीआईएस स्पेशलिस्ट के साथ',
  'with.gis-registered-official': 'बहुत ही सरकारी ठप्पे वाले एक रजिस्टर्ड सर्वेयर के साथ',
  'with.gis-survey-technician': 'सुबह सात बजे से लेवलिंग स्टाफ़ थामे खड़े एक टेक्नीशियन के साथ',
  'with.gis-imagery-expert': 'हद से ज़्यादा ज़ूम-इन कर बैठे एक इमेजरी एक्सपर्ट के साथ',
  'with.gis-kangaroo': 'बार-बार सर्वे के खूँटे चुराने वाले एक कंगारू के साथ',

  // ── 2 · where — locative postposition attached ────────────────────────────
  'where.gis-blue-mountains': 'ब्लू माउंटेन्स की एक खड़ी चट्टान के किनारे',
  'where.gis-map-archive': 'पुराने काग़ज़ी नक़्शों से अटे एक धूल भरे तहख़ाने में',
  'where.gis-outback': 'आउटबैक में, नज़दीकी ट्रिग स्टेशन से चार सौ किमी दूर',
  'where.gis-harbour-ferry': 'सिडनी हार्बर पार करती एक फ़ेरी पर',
  'where.gis-paddock': 'एक किसान के कीचड़ से सने बाड़े में',

  // ── 3 · when — opens the story; the template adds the comma ───────────────
  'when.gis-datum-change': 'जिस दिन डेटम जीडीए94 से बदलकर जीडीए2020 हुआ',
  'when.gis-heatwave': 'जनवरी की पैंतालीस डिग्री वाली एक दोपहर को',
  'when.gis-satellite-pass': 'जब सैटेलाइट ठीक सिर के ऊपर से गुज़र रहा था',
  'when.gis-lodgement-deadline': 'नक़्शा जमा करने की डेडलाइन से एक घंटा पहले',
  'when.gis-lost-signal': 'ठीक उस पल जब जीपीएस का सिग्नल चला गया',

  // ── 4 · did — transitive perfective, agreeing with its object ─────────────
  'did.gis-measuring': 'एक ही सीमा ग्यारह बार नापी',
  'did.gis-digitising': 'पूरे राज्य के हर यूकेलिप्टस को हाथ से डिजिटाइज़ किया',
  'did.gis-drone': 'मीलों दूर तक के इकलौते पेड़ से ही ड्रोन टकरा दिया',
  'did.gis-projection': 'सूरज ढलने तक मैप प्रोजेक्शन पर बहस की',
  'did.gis-hammering-peg': 'सर्वे का खूँटा ठीक ग़लत जगह पर गाड़ दिया',

  // ── 5 · why — postposition phrase closed by «के लिए» ──────────────────────
  'why.gis-centre-of-nsw': 'न्यू साउथ वेल्स का असली केंद्र खोजने के लिए',
  'why.gis-two-millimetres': 'दो मिलीमीटर खिसकी एक सीमा को सुधारने के लिए',
  'why.gis-map-matches-ground': 'नक़्शे को एक बार तो ज़मीन से मिलाने के लिए',
  'why.gis-sausage-sizzle': 'एक कोल्ड ड्रिंक और बारबेक्यू पर भुने सॉसेज के लिए',
  'why.gis-lumpy-earth': 'धरती को ऊबड़-खाबड़ साबित करने के लिए',

  // ── 6 · ending — full clause after «आख़िर में» ────────────────────────────
  'end.gis-long-map': 'प्लॉटर ने चालीस मीटर लंबा नक़्शा छाप दिया',
  'end.gis-house-on-boundary': 'उनका अपना घर पड़ोसी की ज़मीन पर निकला',
  'end.gis-trig-monument': 'पुराने ट्रिग स्टेशन को लंबी सेवा के लिए मेडल मिला',
  'end.gis-barbecue-photos': 'ड्रोन किसी के बारबेक्यू की तस्वीरें लेकर लौटा',
  'end.gis-ocean-gps': 'जीपीएस अड़ा रहा कि वे प्रशांत महासागर के बीचों-बीच हैं',
};
