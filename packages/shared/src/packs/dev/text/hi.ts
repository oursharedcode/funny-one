// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Hindi display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-hi-review — machine-translated stub awaiting native Hindi review per CONTRIBUTING.md.
//
// Authored against the base Hindi template and its per-slot rules, which
// pools/text/hi.ts sets out: "{3}, {2} {0} {1} {5} {4}। आख़िर में {6}।" —
// slot 0 oblique and closed by «ने», slot 1 closed by «के साथ», slot 5 a
// postposition phrase closed by «के लिए» (never «क्योंकि»), slot 4 a
// transitive perfective agreeing with its own object, slot 6 a full clause;
// no text ends in punctuation. Numbers are words, as in the base pools.
//
// For the native reviewer. Adapted, not translated: the office Hinglish an
// Indian software team speaks, written in Devanagari (बग, डेमो, स्प्रिंट,
// रिलीज़, प्रोडक्शन डाउन, रोलबैक, बैकलॉग, टेस्टर, टीम लीडर); AI is «एआई», as
// Hindi news writes it. The neuroslop fixer is a «मिस्त्री» worn out by
// fixing AI's «कचरा कोड» (the picture draws a mechanic with a bucket of
// goo); the AI fleet manager stays a «फ़्लीट मैनेजर» (the picture draws a
// captain). Slot 5 must close with «के लिए», so "because the AI said it was
// a brilliant idea" became "to try the brilliant idea the AI suggested",
// and "held a meeting to plan the next meeting" says «प्लान करने को» so it
// never follows slot 5 with a second «के लिए». Unsure: «टेक्निकल डेट»
// (debt, not date — «चुकाने» settles it; «तकनीकी कर्ज़» is the
// alternative), and the green tests' trailing relative clause («… जो पास
// तो होते हैं पर जाँचते कुछ नहीं»), whose main verb «बनाए» agrees with «टेस्ट».

import type { PoolTextMap } from '../../../pools/schema.js';

export const hi: PoolTextMap = {
  // ── 0 · who — oblique, closed by «ने» ─────────────────────────────────────
  'who.dev-dba': 'एक वहमी डीबीए ने',
  'who.dev-junior-programmer': 'हद से ज़्यादा कॉन्फ़िडेंट एक जूनियर प्रोग्रामर ने',
  'who.dev-senior-developer': 'बर्नआउट से पस्त एक सीनियर डेवलपर ने',
  'who.dev-team-leader': 'हमेशा पॉज़िटिव रहने वाले एक टीम लीडर ने',
  'who.dev-project-manager': 'गैंट चार्ट के दीवाने एक प्रोजेक्ट मैनेजर ने',

  // ── 1 · withWhom — closed by «के साथ» ─────────────────────────────────────
  'with.dev-software-tester': 'मज़े ले-लेकर सब कुछ तोड़ने वाले एक टेस्टर के साथ',
  'with.dev-infrastructure-architect': 'सिर्फ़ बॉक्स बनाने वाले एक इन्फ़्रा आर्किटेक्ट के साथ',
  'with.dev-vibe-coder': 'नंगे पाँव घूमते एक वाइब कोडर के साथ',
  'with.dev-ai-fleet-captain': 'चालीस एआई एजेंट चला रहे एक फ़्लीट मैनेजर के साथ',
  'with.dev-neuroslop-fixer': 'एआई का कचरा कोड ठीक करते-करते थके एक मिस्त्री के साथ',

  // ── 2 · where — locative postposition attached ────────────────────────────
  'where.dev-open-plan-office': 'एक शोर भरे ओपन-प्लान ऑफ़िस में',
  'where.dev-server-room': 'हड्डियाँ जमा देने वाले एक सर्वर रूम में',
  'where.dev-meeting-room': 'कभी ख़त्म न होने वाली एक स्टैंड-अप मीटिंग में',
  'where.dev-home-office': 'काग़ज़ी तौर पर होम ऑफ़िस बनी रसोई की मेज़ पर',
  'where.dev-hackathon': 'रात भर चले एक हैकाथॉन में',

  // ── 3 · when — opens the story; the template adds the comma ───────────────
  'when.dev-friday-release': 'शुक्रवार शाम पाँच बजे, रिलीज़ से ठीक पहले',
  'when.dev-outage': 'जब प्रोडक्शन पूरी तरह डाउन था',
  'when.dev-before-the-demo': 'बड़े डेमो से पाँच मिनट पहले',
  'when.dev-ai-down': 'जिस दिन एआई असिस्टेंट डाउन हो गया',
  'when.dev-sprint-end': 'स्प्रिंट के आख़िरी दिन',

  // ── 4 · did — transitive perfective, agreeing with its object ─────────────
  'did.dev-arguing-with-chatbot': 'एआई से उसी का लिखा बग ठीक करवाने की ज़िद की',
  'did.dev-rewrite': 'पूरा सिस्टम दो-दो बार नए सिरे से लिखा',
  'did.dev-green-tests': 'चार हज़ार टेस्ट बनाए जो पास तो होते हैं पर जाँचते कुछ नहीं',
  'did.dev-off-and-on': 'हर चीज़ को बंद करके दोबारा चालू किया',
  'did.dev-boxes-and-arrows': 'अगली मीटिंग प्लान करने को एक मीटिंग बुलाई',

  // ── 5 · why — postposition phrase closed by «के लिए» ──────────────────────
  'why.dev-ten-x': 'दस गुना ज़्यादा प्रोडक्टिव बनने के लिए',
  'why.dev-ai-said-so': 'एआई का बताया ब्रिलियंट आइडिया आज़माने के लिए',
  'why.dev-tech-debt': 'सालों बाद टेक्निकल डेट चुकाने के लिए',
  'why.dev-resume': 'अपने रिज़्यूमे में चार चाँद लगाने के लिए',
  'why.dev-pizza': 'मुफ़्त पिज़्ज़ा और एक स्टिकर के लिए',

  // ── 6 · ending — full clause after «आख़िर में» ────────────────────────────
  'end.dev-coffee-machine': 'प्रोडक्शन डाउन हुआ और कॉफ़ी मशीन को भी ले डूबा',
  'end.dev-ai-on-holiday': 'एआई प्रोजेक्ट पर क़ब्ज़ा करके छुट्टी पर चला गया',
  'end.dev-bug-trophy': 'बग फ़ीचर बन गया और उसे अवॉर्ड भी मिल गया',
  'end.dev-rollback': 'सब कुछ पिछले मंगलवार वाले वर्ज़न पर रोलबैक हो गया',
  'end.dev-backlog-tower': 'बैकलॉग बिल्डिंग से भी ऊँचा हो गया',
};
