// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Tamil display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-ta-review — machine-translated stub awaiting native Tamil review per CONTRIBUTING.md.
//
// Authored against the base Tamil template and its per-slot rules, which
// pools/text/ta.ts sets out: "{3} {2} {0} {1} {5} {4}. கடைசியில் {6}." —
// slot 0 a bare subject, slot 1 closed by «-உடன்», slot 5 a purpose or
// reason phrase («-க்காக», «-ஏ», «-ஆல்»), slot 4 the sentence's final verb
// in «-ார்கள்», slot 6 a full clause. Numbers are words, as in the base
// pools.
// The datum names keep their digits («ஜிடிஏ94»), the way Tamil news writes
// «ஜி20», with the case suffix after a hyphen.
//
// For the native reviewer. Adapted, not translated, in the words a Tamil
// survey or GIS office uses: சர்வேயர், சர்வே முளை (survey peg), ஸ்டாஃப் (the
// levelling staff), ட்ரிக் ஸ்டேஷன், டேட்டம், லேயர், டிஜிட்டைஸ், மேப்
// புரொஜெக்ஷன், பிளாட்டர், டெட்லைன். The settings stay Australian (ப்ளூ
// மவுண்டன்ஸ், சிட்னி துறைமுகம், அவுட்பேக், நியூ சவுத் வேல்ஸ்); the gum tree
// is «யூகலிப்டஸ்», the paddock a farmer's «மேய்ச்சல் நிலம்», the sausage
// sizzle «சாசேஜ் பார்பிக்யூ» with a «குளிர்பானம்». The cartographer is a
// «வரைபடக் கலைஞர்» (the picture draws a giant quill pen), so that the
// cartographer and the GIS «நிபுணர்» never share a head noun in a story.
// Unsure: «ஒவ்வொன்றுக்கும் விதி பேசும்» for pedantic, and «படு
// அதிகாரபூர்வ» for "very official".

import type { PoolTextMap } from '../../../pools/schema.js';

export const ta: PoolTextMap = {
  // ── 0 · who — bare subject ────────────────────────────────────────────────
  'who.gis-cartographer': 'சின்னத் தவறையும் பொறுக்காத ஒரு வரைபடக் கலைஞர்',
  'who.gis-surveyor': 'வெயிலில் கருகிய ஒரு சர்வேயர்',
  'who.gis-spatial-analyst': 'கனவிலும் ஹீட்மேப் பார்க்கும் ஒரு ஸ்பேஷியல் அனலிஸ்ட்',
  'who.gis-cadastral-engineer': 'ஒவ்வொன்றுக்கும் விதி பேசும் ஒரு கேடஸ்ட்ரல் இன்ஜினியர்',
  'who.gis-geodesist': 'பூமி ஒரு உருளைக்கிழங்கு என்று அறிந்த ஒரு ஜியோடெசிஸ்ட்',

  // ── 1 · withWhom — closed by «-உடன்» ──────────────────────────────────────
  'with.gis-specialist': 'நாற்பத்தேழு லேயர்களை ஆன் செய்து வைத்த ஒரு ஜிஐஎஸ் நிபுணருடன்',
  'with.gis-registered-official': 'படு அதிகாரபூர்வ முத்திரையுள்ள ஒரு பதிவு பெற்ற சர்வேயருடன்',
  'with.gis-survey-technician': 'காலை ஏழு மணி முதல் ஸ்டாஃப் பிடித்து நிற்கும் ஒரு டெக்னீஷியனுடன்',
  'with.gis-imagery-expert': 'தேவைக்கு மீறி ஸூம் செய்துவிட்ட ஒரு இமேஜரி நிபுணருடன்',
  'with.gis-kangaroo': 'சர்வே முளைகளை விடாமல் திருடும் ஒரு கங்காருவுடன்',

  // ── 2 · where — locative attached ─────────────────────────────────────────
  'where.gis-blue-mountains': 'ப்ளூ மவுண்டன்ஸில் ஒரு செங்குத்துப் பாறை விளிம்பில்',
  'where.gis-map-archive': 'பழைய காகித வரைபடங்கள் நிறைந்த தூசி படிந்த நிலவறையில்',
  'where.gis-outback': 'அவுட்பேக்கில், அருகிலுள்ள ட்ரிக் ஸ்டேஷனுக்கு நானூறு கி.மீ. அப்பால்',
  'where.gis-harbour-ferry': 'சிட்னி துறைமுகத்தைக் கடக்கும் ஒரு ஃபெர்ரியில்',
  'where.gis-paddock': 'ஒரு விவசாயியின் சேறும் சகதியுமான மேய்ச்சல் நிலத்தில்',

  // ── 3 · when — opens the story ────────────────────────────────────────────
  'when.gis-datum-change': 'டேட்டம் ஜிடிஏ94-லிருந்து ஜிடிஏ2020-க்கு மாறிய நாளில்',
  'when.gis-heatwave': 'நாற்பத்தைந்து டிகிரி கொளுத்திய ஒரு ஜனவரி மதியம்',
  'when.gis-satellite-pass': 'செயற்கைக்கோள் தலைக்கு மேல் கடந்து சென்றபோது',
  'when.gis-lodgement-deadline': 'பிளானைச் சமர்ப்பிக்கும் டெட்லைனுக்கு ஒரு மணி நேரம் முன்பு',
  'when.gis-lost-signal': 'ஜிபிஎஸ் சிக்னலை இழந்த அந்த நொடியில்',

  // ── 4 · did — final verb in «-ார்கள்» ─────────────────────────────────────
  'did.gis-measuring': 'ஒரே எல்லையைப் பதினொரு முறை அளந்தார்கள்',
  'did.gis-digitising': 'மாநிலத்தின் எல்லா யூகலிப்டஸ் மரங்களையும் கையால் டிஜிட்டைஸ் செய்தார்கள்',
  'did.gis-drone': 'மைல் கணக்கில் இருந்த ஒரே மரத்தில் ட்ரோனை மோதவிட்டார்கள்',
  'did.gis-projection': 'சூரியன் மறையும் வரை மேப் புரொஜெக்ஷன் பற்றி வாதிட்டார்கள்',
  'did.gis-hammering-peg': 'சர்வே முளையைக் கச்சிதமாகத் தவறான இடத்தில் அடித்தார்கள்',

  // ── 5 · why — «-க்காக», «-ஏ», or a cause in «-ஆல்» ────────────────────────
  'why.gis-centre-of-nsw': 'நியூ சவுத் வேல்ஸின் உண்மையான மையத்தைக் கண்டுபிடிக்கவே',
  'why.gis-two-millimetres': 'ஒரு எல்லை இரண்டு மில்லிமீட்டர் விலகியிருந்ததால்',
  'why.gis-map-matches-ground': 'வரைபடம் ஒருவழியாக நிலத்துடன் பொருந்துவதற்காக',
  'why.gis-sausage-sizzle': 'ஒரு குளிர்பானத்துக்காகவும் சாசேஜ் பார்பிக்யூவுக்காகவும்',
  'why.gis-lumpy-earth': 'பூமி மேடுபள்ளமானது என்று நிரூபிக்கவே',

  // ── 6 · ending — full clause after «கடைசியில்» ────────────────────────────
  'end.gis-long-map': 'பிளாட்டர் நாற்பது மீட்டர் நீள வரைபடத்தை அச்சிட்டது',
  'end.gis-house-on-boundary': 'அவர்கள் வீடே பக்கத்து வீட்டாரின் நிலத்தில் இருப்பது தெரியவந்தது',
  'end.gis-trig-monument': 'பழைய ட்ரிக் ஸ்டேஷனுக்கு நீண்ட சேவைக்கான பதக்கம் கிடைத்தது',
  'end.gis-barbecue-photos': 'ட்ரோன் யாரோ ஒருவரின் பார்பிக்யூ படங்களுடன் திரும்பியது',
  'end.gis-ocean-gps': 'அவர்கள் பசிபிக் பெருங்கடலின் நடுவில் இருப்பதாக ஜிபிஎஸ் அடம்பிடித்தது',
};
