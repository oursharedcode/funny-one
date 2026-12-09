// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Telugu display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-te-review — machine-translated stub awaiting native Telugu review per CONTRIBUTING.md.
//
// Authored against the base Telugu template and its per-slot rules, which
// pools/text/te.ts sets out: "{3} {2} {0} {1} {5} {4}. చివరికి {6}." —
// slot 0 a bare subject, slot 1 closed by «-తో కలిసి», slot 5 a purpose or
// reason phrase («-డానికి», «కోసం», «… కాబట్టి»), slot 4 the final verb in
// simple past «-ఆరు», slot 6 a full clause. A consonant-final loanword
// takes a ZWNJ before its suffix. Numbers are words, as in the base pools.
// The datum names keep their digits («జీడీఏ94»), the way Telugu news writes
// «జీ20».
//
// For the native reviewer. Adapted, not translated, in the words a Telugu
// survey or GIS office uses: సర్వేయర్, సర్వే గూటం (survey peg), స్టాఫ్ (the
// levelling staff), ట్రిగ్ స్టేషన్, డేటమ్, లేయర్లు, డిజిటైజ్, మ్యాప్
// ప్రొజెక్షన్, ప్లాటర్, డెడ్‌లైన్. The settings stay Australian (బ్లూ మౌంటెన్స్,
// సిడ్నీ హార్బర్, ఔట్‌బ్యాక్, న్యూ సౌత్ వేల్స్); the gum tree is «యూకలిప్టస్»
// (the village name «నీలగిరి చెట్టు» is an option), the paddock a farmer's
// «పచ్చిక బయలు», the sausage sizzle «బార్బెక్యూ సాసేజ్» with a «కూల్
// డ్రింక్», the everyday Telugu word for a soft drink. The GIS and imagery
// specialists are «ఎక్స్‌పర్ట్», not «నిపుణుడు», to stay gender-neutral.
// Unsure: the spelling «కెడాస్ట్రల్», and «గూటం» for a survey peg.

import type { PoolTextMap } from '../../../pools/schema.js';

export const te: PoolTextMap = {
  // ── 0 · who — bare subject ────────────────────────────────────────────────
  'who.gis-cartographer': 'చిన్న తప్పునూ సహించని ఒక కార్టోగ్రాఫర్',
  'who.gis-surveyor': 'ఎండకు కమిలిపోయిన ఒక సర్వేయర్',
  'who.gis-spatial-analyst': 'కలల్లో కూడా హీట్‌మ్యాప్‌లు చూసే ఒక స్పేషియల్ అనలిస్ట్',
  'who.gis-cadastral-engineer': 'ప్రతి చిన్నదానికీ రూల్స్ మాట్లాడే ఒక కెడాస్ట్రల్ ఇంజనీర్',
  'who.gis-geodesist': 'భూమి బంగాళదుంప అని తెలిసిన ఒక జియోడెసిస్ట్',

  // ── 1 · withWhom — closed by «-తో కలిసి» ──────────────────────────────────
  'with.gis-specialist': 'నలభై ఏడు లేయర్లు ఆన్ చేసి ఉంచిన ఒక జీఐఎస్ ఎక్స్‌పర్ట్‌తో కలిసి',
  'with.gis-registered-official': 'చాలా అధికారిక స్టాంపు ఉన్న ఒక రిజిస్టర్డ్ సర్వేయర్‌తో కలిసి',
  'with.gis-survey-technician':
    'పొద్దున ఏడింటి నుంచి స్టాఫ్ పట్టుకు నిలబడ్డ ఒక టెక్నీషియన్‌తో కలిసి',
  'with.gis-imagery-expert': 'మరీ ఎక్కువగా జూమ్ చేసేసిన ఒక ఇమేజరీ ఎక్స్‌పర్ట్‌తో కలిసి',
  'with.gis-kangaroo': 'సర్వే గూటాలను మాటిమాటికీ కొట్టేసే ఒక కంగారూతో కలిసి',

  // ── 2 · where — locative «-లో» attached ───────────────────────────────────
  'where.gis-blue-mountains': 'బ్లూ మౌంటెన్స్‌లో ఒక కొండ అంచున',
  'where.gis-map-archive': 'పాత కాగితపు మ్యాపులతో నిండిన దుమ్ము పట్టిన నేలమాళిగలో',
  'where.gis-outback': 'ఔట్‌బ్యాక్‌లో, దగ్గరి ట్రిగ్ స్టేషన్‌కు నాలుగు వందల కి.మీ. దూరంలో',
  'where.gis-harbour-ferry': 'సిడ్నీ హార్బర్ దాటుతున్న ఒక ఫెర్రీలో',
  'where.gis-paddock': 'ఒక రైతుకు చెందిన బురద బురదగా ఉన్న పచ్చిక బయలులో',

  // ── 3 · when — closed time adverbial ──────────────────────────────────────
  'when.gis-datum-change': 'డేటమ్ జీడీఏ94 నుంచి జీడీఏ2020కి మారిన రోజున',
  'when.gis-heatwave': 'నలభై ఐదు డిగ్రీల ఎండ కాసిన ఒక జనవరి మధ్యాహ్నం',
  'when.gis-satellite-pass': 'శాటిలైట్ సరిగ్గా నెత్తి మీదుగా వెళ్తుండగా',
  'when.gis-lodgement-deadline': 'ప్లాన్ దాఖలు చేసే డెడ్‌లైన్‌కి గంట ముందు',
  'when.gis-lost-signal': 'జీపీఎస్ సిగ్నల్ పోయిన క్షణంలో',

  // ── 4 · did — final verb in simple past «-ఆరు» ────────────────────────────
  'did.gis-measuring': 'ఒకే సరిహద్దును పదకొండుసార్లు కొలిచారు',
  'did.gis-digitising': 'రాష్ట్రంలోని ప్రతి యూకలిప్టస్ చెట్టునీ చేత్తో డిజిటైజ్ చేశారు',
  'did.gis-drone': 'మైళ్ళ దూరం వరకూ ఉన్న ఒకే ఒక్క చెట్టుకి డ్రోన్‌ని గుద్దేశారు',
  'did.gis-projection': 'పొద్దుగూకే దాకా మ్యాప్ ప్రొజెక్షన్ల గురించి వాదించుకున్నారు',
  'did.gis-hammering-peg': 'సర్వే గూటాన్ని సరిగ్గా తప్పు చోటులో పాతేశారు',

  // ── 5 · why — «-డానికి», «కోసం» or «… కాబట్టి» ────────────────────────────
  'why.gis-centre-of-nsw': 'న్యూ సౌత్ వేల్స్ అసలు కేంద్రాన్ని కనిపెట్టడానికి',
  'why.gis-two-millimetres': 'ఒక సరిహద్దు రెండు మిల్లీమీటర్లు తప్పింది కాబట్టి',
  'why.gis-map-matches-ground': 'మ్యాప్ ఎట్టకేలకు నేలతో సరిపోలడానికి',
  'why.gis-sausage-sizzle': 'ఒక కూల్ డ్రింక్, బార్బెక్యూ సాసేజ్ కోసం',
  'why.gis-lumpy-earth': 'భూమి ఎగుడుదిగుడుగా ఉందని నిరూపించడానికి',

  // ── 6 · ending — full clause after «చివరికి» ──────────────────────────────
  'end.gis-long-map': 'ప్లాటర్ నలభై మీటర్ల పొడవైన మ్యాప్ ప్రింట్ చేసింది',
  'end.gis-house-on-boundary': 'వాళ్ళ సొంత ఇల్లే పక్కింటివాళ్ళ స్థలంలో ఉందని తేలింది',
  'end.gis-trig-monument': 'పాత ట్రిగ్ స్టేషన్‌కి సుదీర్ఘ సేవకు గాను పతకం దక్కింది',
  'end.gis-barbecue-photos': 'డ్రోన్ ఎవరిదో బార్బెక్యూ ఫోటోలతో తిరిగొచ్చింది',
  'end.gis-ocean-gps': 'వాళ్ళు పసిఫిక్ మహాసముద్రం మధ్యలో ఉన్నారని జీపీఎస్ పట్టుబట్టింది',
};
