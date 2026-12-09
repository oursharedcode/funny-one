// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Telugu display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-te-review — machine-translated stub awaiting native Telugu review per CONTRIBUTING.md.
//
// Authored against the base Telugu template and its per-slot rules, which
// pools/text/te.ts sets out: "{3} {2} {0} {1} {5} {4}. చివరికి {6}." —
// slot 0 a bare subject, slot 1 closed by «-తో కలిసి», slot 5 a purpose or
// reason phrase («-డానికి», «కోసం», «… కాబట్టి»), slot 4 the final verb in
// simple past «-ఆరు», slot 6 a full clause. A consonant-final loanword
// takes a ZWNJ before its suffix. Numbers are words, as in the base pools.
//
// For the native reviewer. Adapted, not translated: the English a Telugu
// software team mixes in, written in Telugu script (బగ్, డెమో, స్ప్రింట్,
// రిలీజ్, ప్రొడక్షన్ డౌన్, రోల్‌బ్యాక్, బ్యాక్‌లాగ్, టెస్టర్, టీమ్ లీడర్); AI is
// «ఏఐ». The neuroslop fixer is a «మెకానిక్» worn out by mending AI's «చెత్త
// కోడ్» (the picture draws a mechanic with a bucket of goo); the AI fleet
// manager stays a «ఫ్లీట్ మేనేజర్» (the picture draws a captain). Unsure:
// «టెక్నికల్ డెట్» (debt, not date — «తీర్చేయడానికి» settles it; «టెక్నికల్
// అప్పు» is the alternative), and the green tests' two stacked
// participles («ఏమీ టెస్ట్ చేయని, అన్నీ పాసయ్యే»).

import type { PoolTextMap } from '../../../pools/schema.js';

export const te: PoolTextMap = {
  // ── 0 · who — bare subject ────────────────────────────────────────────────
  'who.dev-dba': 'ప్రతిదాన్నీ అనుమానించే ఒక డీబీఏ',
  'who.dev-junior-programmer': 'మితిమీరిన కాన్ఫిడెన్స్‌తో ఉన్న ఒక జూనియర్ ప్రోగ్రామర్',
  'who.dev-senior-developer': 'బర్న్‌అవుట్‌తో అలసిపోయిన ఒక సీనియర్ డెవలపర్',
  'who.dev-team-leader': 'ఎప్పుడూ పాజిటివ్‌గా ఉండే ఒక టీమ్ లీడర్',
  'who.dev-project-manager': 'గాంట్ చార్టుల పిచ్చి పట్టిన ఒక ప్రాజెక్ట్ మేనేజర్',

  // ── 1 · withWhom — closed by «-తో కలిసి» ──────────────────────────────────
  'with.dev-software-tester': 'అన్నీ సరదాగా విరగ్గొట్టే ఒక టెస్టర్‌తో కలిసి',
  'with.dev-infrastructure-architect': 'బాక్సులు మాత్రమే గీసే ఒక ఇన్‌ఫ్రా ఆర్కిటెక్ట్‌తో కలిసి',
  'with.dev-vibe-coder': 'చెప్పుల్లేకుండా తిరిగే ఒక వైబ్ కోడర్‌తో కలిసి',
  'with.dev-ai-fleet-captain': 'నలభై ఏఐ ఏజెంట్లను నడిపే ఒక ఫ్లీట్ మేనేజర్‌తో కలిసి',
  'with.dev-neuroslop-fixer': 'ఏఐ చెత్త కోడ్ బాగుచేసి అలిసిపోయిన ఒక మెకానిక్‌తో కలిసి',

  // ── 2 · where — locative «-లో» attached ───────────────────────────────────
  'where.dev-open-plan-office': 'గోలగోలగా ఉండే ఒక ఓపెన్-ప్లాన్ ఆఫీసులో',
  'where.dev-server-room': 'ఎముకలు కొరికే చలి ఉన్న ఒక సర్వర్ రూమ్‌లో',
  'where.dev-meeting-room': 'ఎప్పటికీ ముగియని ఒక స్టాండ్-అప్ మీటింగ్‌లో',
  'where.dev-home-office': 'అధికారికంగా హోమ్ ఆఫీస్‌గా మారిన వంటింటి టేబుల్ దగ్గర',
  'where.dev-hackathon': 'రాత్రంతా సాగిన ఒక హ్యాకథాన్‌లో',

  // ── 3 · when — closed time adverbial ──────────────────────────────────────
  'when.dev-friday-release': 'శుక్రవారం సాయంత్రం ఐదింటికి, సరిగ్గా రిలీజ్‌కి ముందు',
  'when.dev-outage': 'ప్రొడక్షన్ పూర్తిగా డౌన్ అయి ఉన్నప్పుడు',
  'when.dev-before-the-demo': 'పెద్ద డెమోకి ఐదు నిమిషాల ముందు',
  'when.dev-ai-down': 'ఏఐ అసిస్టెంట్ డౌన్ అయిన రోజున',
  'when.dev-sprint-end': 'ఒక స్ప్రింట్ చివరి రోజున',

  // ── 4 · did — final verb in simple past «-ఆరు» ────────────────────────────
  'did.dev-arguing-with-chatbot': 'ఏఐ రాసిన బగ్‌ని అదే ఏఐని సరిచేయమని అడిగారు',
  'did.dev-rewrite': 'సిస్టమ్ మొత్తాన్నీ రెండుసార్లు మొదటి నుంచి తిరగరాశారు',
  'did.dev-green-tests': 'ఏమీ టెస్ట్ చేయని, అన్నీ పాసయ్యే నాలుగు వేల టెస్టులు జెనరేట్ చేశారు',
  'did.dev-off-and-on': 'అన్నీ ఆఫ్ చేసి మళ్ళీ ఆన్ చేశారు',
  'did.dev-boxes-and-arrows': 'తర్వాతి మీటింగ్ ప్లాన్ చేయడానికి ఒక మీటింగ్ పెట్టారు',

  // ── 5 · why — «-డానికి», «కోసం» or «… కాబట్టి» ────────────────────────────
  'why.dev-ten-x': 'పది రెట్లు ఎక్కువ ప్రొడక్టివ్‌గా మారడానికి',
  'why.dev-ai-said-so': 'అది అద్భుతమైన ఐడియా అని ఏఐ చెప్పింది కాబట్టి',
  'why.dev-tech-debt': 'ఎట్టకేలకు టెక్నికల్ డెట్ తీర్చేయడానికి',
  'why.dev-resume': 'రెజ్యూమేలో అదిరిపోయేలా కనిపించడానికి',
  'why.dev-pizza': 'ఫ్రీ పిజ్జా, ఒక స్టిక్కర్ కోసం',

  // ── 6 · ending — full clause after «చివరికి» ──────────────────────────────
  'end.dev-coffee-machine': 'ప్రొడక్షన్ డౌన్ అయి, కాఫీ మెషీన్‌ని కూడా వెంట తీసుకుపోయింది',
  'end.dev-ai-on-holiday': 'ఏఐ ప్రాజెక్ట్‌ని చేజిక్కించుకుని సెలవుపై వెళ్ళిపోయింది',
  'end.dev-bug-trophy': 'బగ్ ఫీచర్‌గా మారి అవార్డు కూడా గెలుచుకుంది',
  'end.dev-rollback': 'అంతా పోయిన మంగళవారం నాటికి రోల్‌బ్యాక్ అయింది',
  'end.dev-backlog-tower': 'బ్యాక్‌లాగ్ బిల్డింగ్ కంటే ఎత్తుగా పెరిగిపోయింది',
};
