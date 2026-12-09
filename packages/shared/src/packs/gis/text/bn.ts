// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Bengali display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-bn-review — machine-translated stub awaiting native Bengali review per CONTRIBUTING.md.
//
// Authored against the base Bengali template and its per-slot rules, which
// pools/text/bn.ts sets out: "{3} {2} {0} {1} {5} {4}। শেষমেশ {6}।" — slot 0
// a bare nominative with «এক», slot 1 a genitive closed by «সাথে», slot 5
// a purpose «-তে», «-এর জন্য» or a cause closed by «বলে», slot 4 the final
// verb in ordinary simple past («-ল»), slot 6 a past clause; standard
// colloquial Bengali as written in Bangladesh, Bangla Academy spelling.
// Numbers are words, as in the base pools.
// The datum names keep their digits, in Bengali numerals with a hyphen
// («জিডিএ-৯৪»), the way the press writes «জি-২০».
//
// For the native reviewer. Adapted, not translated, in the words a
// surveyor in Bangladesh uses: সার্ভেয়ার, জরিপের খুঁটি (survey peg), স্টাফ
// (the levelling staff), ট্রিগ স্টেশন, ডেটাম, লেয়ার, ডিজিটাইজ, ম্যাপ
// প্রজেকশন, প্লটার, নকশা জমা (lodging the plan). The settings stay
// Australian (ব্লু মাউন্টেনস, সিডনি হারবার, আউটব্যাক, নিউ সাউথ ওয়েলস), and
// the state is an «অঙ্গরাজ্য»; the gum tree is «ইউক্যালিপটাস», the paddock
// a farmer's «চারণভূমি», the sausage sizzle «বারবিকিউ সসেজ» with a cold
// drink. Unsure: the spelling «স্প্যাশিয়াল» (spatial), and «মানচিত্রকার»
// against the loan «কার্টোগ্রাফার».

import type { PoolTextMap } from '../../../pools/schema.js';

export const bn: PoolTextMap = {
  // ── 0 · who — bare nominative, storytelling «এক» ──────────────────────────
  'who.gis-cartographer': 'চরম খুঁতখুঁতে এক মানচিত্রকার',
  'who.gis-surveyor': 'রোদে পোড়া এক সার্ভেয়ার',
  'who.gis-spatial-analyst': 'স্বপ্নেও হিটম্যাপ দেখা এক স্প্যাশিয়াল অ্যানালিস্ট',
  'who.gis-cadastral-engineer': 'চুলচেরা হিসাব করা এক ক্যাডাস্ট্রাল ইঞ্জিনিয়ার',
  'who.gis-geodesist': 'পৃথিবীকে আলু বলে জানা এক জিওডেসিস্ট',

  // ── 1 · withWhom — genitive closed by «সাথে» ──────────────────────────────
  'with.gis-specialist': 'সাতচল্লিশটা লেয়ার চালু রাখা এক জিআইএস বিশেষজ্ঞের সাথে',
  'with.gis-registered-official': 'ভীষণ সরকারি সিলমোহর হাতে এক নিবন্ধিত সার্ভেয়ারের সাথে',
  'with.gis-survey-technician': 'সকাল সাতটা থেকে স্টাফ ধরে দাঁড়িয়ে থাকা এক টেকনিশিয়ানের সাথে',
  'with.gis-imagery-expert': 'স্যাটেলাইট ছবিতে বড্ড বেশি জুম করে ফেলা এক বিশেষজ্ঞের সাথে',
  'with.gis-kangaroo': 'বারবার জরিপের খুঁটি চুরি করা এক ক্যাঙারুর সাথে',

  // ── 2 · where — locative attached ─────────────────────────────────────────
  'where.gis-blue-mountains': 'ব্লু মাউন্টেনসের এক খাড়া পাহাড়ের কিনারায়',
  'where.gis-map-archive': 'পুরোনো কাগজের মানচিত্রে ঠাসা এক ধুলোমাখা বেসমেন্টে',
  'where.gis-outback': 'আউটব্যাকে, সবচেয়ে কাছের ট্রিগ স্টেশন থেকে চারশো কিমি দূরে',
  'where.gis-harbour-ferry': 'সিডনি হারবার পাড়ি দেওয়া এক ফেরিতে',
  'where.gis-paddock': 'এক কৃষকের কাদায় থিকথিকে চারণভূমিতে',

  // ── 3 · when — opens the story ────────────────────────────────────────────
  'when.gis-datum-change': 'ডেটাম জিডিএ-৯৪ থেকে জিডিএ-২০২০ হওয়ার দিন',
  'when.gis-heatwave': 'জানুয়ারির এক পঁয়তাল্লিশ ডিগ্রির দুপুরে',
  'when.gis-satellite-pass': 'স্যাটেলাইট ঠিক মাথার ওপর দিয়ে যাওয়ার সময়',
  'when.gis-lodgement-deadline': 'নকশা জমা দেওয়ার ডেডলাইনের এক ঘণ্টা আগে',
  'when.gis-lost-signal': 'জিপিএস সিগন্যাল হারানোর মুহূর্তে',

  // ── 4 · did — final verb, ordinary simple past «-ল» ───────────────────────
  'did.gis-measuring': 'একই সীমানা এগারোবার মাপল',
  'did.gis-digitising': 'পুরো অঙ্গরাজ্যের প্রতিটা ইউক্যালিপটাস গাছ হাতে ডিজিটাইজ করল',
  'did.gis-drone': 'মাইলের পর মাইলের একমাত্র গাছটাতেই ড্রোন ঠুকে দিল',
  'did.gis-projection': 'সূর্য ডোবা পর্যন্ত ম্যাপ প্রজেকশন নিয়ে তর্ক করল',
  'did.gis-hammering-peg': 'জরিপের খুঁটিটা নিখুঁতভাবে ভুল জায়গায় পুঁতল',

  // ── 5 · why — purpose «-তে», «-এর জন্য», or a cause closed by «বলে» ───────
  'why.gis-centre-of-nsw': 'নিউ সাউথ ওয়েলসের আসল কেন্দ্রবিন্দু খুঁজতে',
  'why.gis-two-millimetres': 'একটা সীমানা দুই মিলিমিটার সরে গিয়েছিল বলে',
  'why.gis-map-matches-ground': 'মানচিত্রটাকে অবশেষে মাটির সাথে মেলাতে',
  'why.gis-sausage-sizzle': 'একটা ঠান্ডা পানীয় আর বারবিকিউ সসেজের জন্য',
  'why.gis-lumpy-earth': 'পৃথিবী যে এবড়োখেবড়ো তা প্রমাণ করতে',

  // ── 6 · ending — past clause after «শেষমেশ» ───────────────────────────────
  'end.gis-long-map': 'প্লটার চল্লিশ মিটার লম্বা এক মানচিত্র ছাপল',
  'end.gis-house-on-boundary': 'দেখা গেল ওদের নিজেদের বাড়িটাই প্রতিবেশীর জমিতে',
  'end.gis-trig-monument': 'পুরোনো ট্রিগ স্টেশনটা দীর্ঘ সেবার জন্য পদক পেল',
  'end.gis-barbecue-photos': 'ড্রোনটা কারও বারবিকিউয়ের ছবি নিয়ে ফিরে এল',
  'end.gis-ocean-gps': 'জিপিএস জোর দিয়ে বলল, ওরা প্রশান্ত মহাসাগরের মাঝখানে',
};
