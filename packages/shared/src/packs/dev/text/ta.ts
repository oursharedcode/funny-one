// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Tamil display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-ta-review — machine-translated stub awaiting native Tamil review per CONTRIBUTING.md.
//
// Authored against the base Tamil template and its per-slot rules, which
// pools/text/ta.ts sets out: "{3} {2} {0} {1} {5} {4}. கடைசியில் {6}." —
// slot 0 a bare subject, slot 1 closed by «-உடன்», slot 5 a purpose or
// reason phrase («-க்காக», «-ஏ», «-ஆல்»), slot 4 the sentence's final verb
// in «-ார்கள்», slot 6 a full clause. Numbers are words, as in the base
// pools.
//
// For the native reviewer. Adapted, not translated: the English a Tamil
// software team mixes in, written in Tamil script (பக், டெமோ, ஸ்பிரின்ட்,
// ரிலீஸ், புரொடக்ஷன், டவுன், ரோல்பேக், பேக்லாக், டெஸ்டர், டீம் லீடர்); AI is
// «ஏஐ». The paranoid DBA is a «சந்தேகப் பிராணி»; the neuroslop fixer a
// «மெக்கானிக்» worn out by cleaning up AI's «குப்பை» (the picture draws a
// mechanic with a bucket of goo — and «கோடை», the accusative of «கோட்»,
// would also read "summer"); the AI fleet manager stays a «ஃப்ளீட்
// மேனேஜர்» (the picture draws a captain). Unsure: «டெக்னிக்கல் கடன்», a
// half-calque for tech debt («தொழில்நுட்பக் கடன்» is the alternative), and
// «கேன்ட் சார்ட்» for the Gantt chart.

import type { PoolTextMap } from '../../../pools/schema.js';

export const ta: PoolTextMap = {
  // ── 0 · who — bare subject ────────────────────────────────────────────────
  'who.dev-dba': 'சந்தேகப் பிராணியான ஒரு டிபிஏ',
  'who.dev-junior-programmer': 'அளவுக்கு மீறிய தன்னம்பிக்கை கொண்ட ஒரு ஜூனியர் புரோகிராமர்',
  'who.dev-senior-developer': 'பர்ன்அவுட்டில் சோர்ந்துபோன ஒரு சீனியர் டெவலப்பர்',
  'who.dev-team-leader': 'எப்போதும் பாசிட்டிவ்வாக இருக்கும் ஒரு டீம் லீடர்',
  'who.dev-project-manager': 'கேன்ட் சார்ட் பைத்தியம் பிடித்த ஒரு புராஜெக்ட் மேனேஜர்',

  // ── 1 · withWhom — closed by «-உடன்» ──────────────────────────────────────
  'with.dev-software-tester': 'எல்லாவற்றையும் உடைத்து ரசிக்கும் ஒரு டெஸ்டருடன்',
  'with.dev-infrastructure-architect': 'பெட்டிகள் மட்டுமே வரையும் ஒரு இன்ஃப்ரா ஆர்க்கிடெக்ட்டுடன்',
  'with.dev-vibe-coder': 'செருப்பு போடாத ஒரு வைப் கோடருடன்',
  'with.dev-ai-fleet-captain': 'நாற்பது ஏஐ ஏஜென்ட்களை இயக்கும் ஒரு ஃப்ளீட் மேனேஜருடன்',
  'with.dev-neuroslop-fixer': 'ஏஐ குப்பையைச் சுத்தம் செய்து ஓய்ந்த ஒரு மெக்கானிக்குடன்',

  // ── 2 · where — locative attached ─────────────────────────────────────────
  'where.dev-open-plan-office': 'சத்தம் நிறைந்த ஒரு ஓபன்-பிளான் ஆபீஸில்',
  'where.dev-server-room': 'எலும்பை உறைய வைக்கும் ஒரு சர்வர் அறையில்',
  'where.dev-meeting-room': 'முடிவே இல்லாத ஒரு ஸ்டாண்ட்-அப் மீட்டிங்கில்',
  'where.dev-home-office': 'அதிகாரப்பூர்வமாக ஹோம் ஆபீஸான சமையலறை மேசையில்',
  'where.dev-hackathon': 'இரவு முழுக்க நடந்த ஒரு ஹேக்கத்தானில்',

  // ── 3 · when — opens the story ────────────────────────────────────────────
  'when.dev-friday-release': 'வெள்ளி மாலை ஐந்து மணிக்கு, ரிலீஸுக்குச் சற்று முன்',
  'when.dev-outage': 'புரொடக்ஷன் முடங்கிக் கிடந்த நேரத்தின் நடுவே',
  'when.dev-before-the-demo': 'பெரிய டெமோவுக்கு ஐந்து நிமிடம் முன்பு',
  'when.dev-ai-down': 'ஏஐ அசிஸ்டன்ட் டவுன் ஆன அந்த நாளில்',
  'when.dev-sprint-end': 'ஒரு ஸ்பிரின்ட்டின் கடைசி நாளில்',

  // ── 4 · did — final verb in «-ார்கள்» ─────────────────────────────────────
  'did.dev-arguing-with-chatbot': 'ஏஐ எழுதிய பக்கை அதே ஏஐயிடம் சரிசெய்யச் சொன்னார்கள்',
  'did.dev-rewrite': 'முழு சிஸ்டத்தையும் இரண்டு தடவை முதலிலிருந்து எழுதினார்கள்',
  'did.dev-green-tests': 'எல்லாமே பாஸான, எதையுமே சோதிக்காத நான்காயிரம் டெஸ்ட் உருவாக்கினார்கள்',
  'did.dev-off-and-on': 'எல்லாவற்றையும் அணைத்து மீண்டும் ஆன் செய்தார்கள்',
  'did.dev-boxes-and-arrows': 'அடுத்த மீட்டிங்கைத் திட்டமிட ஒரு மீட்டிங் நடத்தினார்கள்',

  // ── 5 · why — «-க்காக», «-ஏ», or a cause in «-ஆல்» ────────────────────────
  'why.dev-ten-x': 'பத்து மடங்கு புரொடக்டிவ் ஆவதற்காக',
  'why.dev-ai-said-so': 'இது அருமையான ஐடியா என்று ஏஐ சொன்னதால்',
  'why.dev-tech-debt': 'ஒருவழியாக டெக்னிக்கல் கடனை அடைப்பதற்காக',
  'why.dev-resume': 'ரெஸ்யூமில் அசத்தலாகத் தெரிவதற்காக',
  'why.dev-pizza': 'இலவச பீட்சாவுக்காகவும் ஒரு ஸ்டிக்கருக்காகவும்',

  // ── 6 · ending — full clause after «கடைசியில்» ────────────────────────────
  'end.dev-coffee-machine': 'புரொடக்ஷன் டவுனாகி, காபி மெஷினையும் கூடவே கொண்டுபோனது',
  'end.dev-ai-on-holiday': 'ஏஐ புராஜெக்ட்டைக் கைப்பற்றிவிட்டு விடுமுறைக்குப் போனது',
  'end.dev-bug-trophy': 'பக் ஒரு ஃபீச்சராக மாறி விருதும் வென்றது',
  'end.dev-rollback': 'முழு புராஜெக்ட்டும் போன செவ்வாய்க்கிழமைக்கு ரோல்பேக் ஆனது',
  'end.dev-backlog-tower': 'பேக்லாக் கட்டடத்தையே மிஞ்சும் உயரத்துக்கு வளர்ந்தது',
};
