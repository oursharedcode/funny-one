// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Bengali display texts (B-36), machine-drafted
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
//
// For the native reviewer. Adapted, not translated: the English a
// Bangladeshi software team mixes in, written in Bengali script (বাগ, ডেমো,
// স্প্রিন্ট, রিলিজ, প্রোডাকশন ডাউন, রোলব্যাক, ব্যাকলগ, টেস্টার, টিম লিডার);
// AI is «এআই». The neuroslop fixer is a «মিস্ত্রি» worn out by mending
// AI's «জঞ্জাল কোড» (the picture draws a mechanic with a bucket of goo);
// the AI fleet manager stays a «ফ্লিট ম্যানেজার» (the picture draws a
// captain); the résumé is the «সিভি» Bangladesh says. Unsure: «টেকনিক্যাল
// ডেট» (debt, not date — «শোধ» settles it; «কারিগরি ঋণ» is the
// alternative), «পিৎজা» against «পিজ্জা», and «সন্দেহবাতিক» for paranoid.

import type { PoolTextMap } from '../../../pools/schema.js';

export const bn: PoolTextMap = {
  // ── 0 · who — bare nominative, storytelling «এক» ──────────────────────────
  'who.dev-dba': 'ভীষণ সন্দেহবাতিক এক ডিবিএ',
  'who.dev-junior-programmer': 'মাত্রাছাড়া কনফিডেন্ট এক জুনিয়র প্রোগ্রামার',
  'who.dev-senior-developer': 'বার্নআউটে কাহিল এক সিনিয়র ডেভেলপার',
  'who.dev-team-leader': 'সবসময় পজিটিভ থাকা এক টিম লিডার',
  'who.dev-project-manager': 'গ্যান্ট চার্ট-পাগল এক প্রজেক্ট ম্যানেজার',

  // ── 1 · withWhom — genitive closed by «সাথে» ──────────────────────────────
  'with.dev-software-tester': 'মহানন্দে সব ভেঙে ফেলা এক টেস্টারের সাথে',
  'with.dev-infrastructure-architect': 'শুধু বক্স আঁকা এক ইনফ্রা আর্কিটেক্টের সাথে',
  'with.dev-vibe-coder': 'খালি পায়ে ঘোরা এক ভাইব কোডারের সাথে',
  'with.dev-ai-fleet-captain': 'চল্লিশটা এআই এজেন্ট চালানো এক ফ্লিট ম্যানেজারের সাথে',
  'with.dev-neuroslop-fixer': 'এআই-এর জঞ্জাল কোড সারাতে সারাতে ক্লান্ত এক মিস্ত্রির সাথে',

  // ── 2 · where — locative attached ─────────────────────────────────────────
  'where.dev-open-plan-office': 'হট্টগোলে ভরা এক ওপেন-প্ল্যান অফিসে',
  'where.dev-server-room': 'হাড়কাঁপানো ঠান্ডা এক সার্ভার রুমে',
  'where.dev-meeting-room': 'কখনো শেষ না হওয়া এক স্ট্যান্ড-আপ মিটিংয়ে',
  'where.dev-home-office': 'কাগজে-কলমে হোম অফিস হয়ে যাওয়া রান্নাঘরের টেবিলে',
  'where.dev-hackathon': 'সারা রাত ধরে চলা এক হ্যাকাথনে',

  // ── 3 · when — opens the story ────────────────────────────────────────────
  'when.dev-friday-release': 'শুক্রবার বিকেল পাঁচটায়, ঠিক রিলিজের আগে',
  'when.dev-outage': 'প্রোডাকশন ডাউন থাকার একেবারে মাঝখানে',
  'when.dev-before-the-demo': 'বড় ডেমোর ঠিক পাঁচ মিনিট আগে',
  'when.dev-ai-down': 'এআই অ্যাসিস্ট্যান্ট ডাউন হওয়ার দিন',
  'when.dev-sprint-end': 'এক স্প্রিন্টের শেষ দিনে',

  // ── 4 · did — final verb, ordinary simple past «-ল» ───────────────────────
  'did.dev-arguing-with-chatbot': 'এআই-এর লেখা বাগ এআই-কেই সারাতে বলল',
  'did.dev-rewrite': 'পুরো সিস্টেমটা দু-দুবার একদম গোড়া থেকে লিখল',
  'did.dev-green-tests': 'সব পাস করা অথচ কিছুই যাচাই না করা চার হাজার টেস্ট বানাল',
  'did.dev-off-and-on': 'সবকিছু বন্ধ করে আবার চালু করল',
  'did.dev-boxes-and-arrows': 'পরের মিটিংয়ের প্ল্যান করতে একটা মিটিং ডাকল',

  // ── 5 · why — purpose «-তে», «-এর জন্য», or a cause closed by «বলে» ───────
  'why.dev-ten-x': 'দশ গুণ বেশি প্রোডাক্টিভ হতে',
  'why.dev-ai-said-so': 'এআই এটাকে দুর্দান্ত আইডিয়া বলেছিল বলে',
  'why.dev-tech-debt': 'অবশেষে টেকনিক্যাল ডেট শোধ করতে',
  'why.dev-resume': 'নিজেদের সিভি ঝকঝকে করতে',
  'why.dev-pizza': 'ফ্রি পিৎজা আর একটা স্টিকারের জন্য',

  // ── 6 · ending — past clause after «শেষমেশ» ───────────────────────────────
  'end.dev-coffee-machine': 'প্রোডাকশন ডাউন হলো, সাথে কফি মেশিনটাকেও ডোবাল',
  'end.dev-ai-on-holiday': 'এআই প্রজেক্টের দখল নিয়ে ছুটিতে চলে গেল',
  'end.dev-bug-trophy': 'বাগটা ফিচার হয়ে গেল, আবার পুরস্কারও জিতল',
  'end.dev-rollback': 'পুরো প্রজেক্ট গত মঙ্গলবারের ভার্সনে রোলব্যাক হলো',
  'end.dev-backlog-tower': 'ব্যাকলগটা বিল্ডিংয়ের চেয়েও উঁচু হয়ে গেল',
};
