// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Persian display texts (B-36), machine-drafted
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
// For the reviewer: Iranian developers' Persian, loanwords and all — باگ، فیچر،
// اسپرینت، بک‌لاگ، ریلیز، پروداکشن، دمو، استندآپ، تست، پاس، رول‌بک، تیم‌لید،
// جونیور، سنیور، دولوپر، وایب‌کدر، ایجنت، برن‌اوت، اوپن‌اسپیس، باکس — with
// «هوش مصنوعی» and «بدهی فنی». Production "went down" as servers do:
// «پروداکشن خوابید». "Five on a Friday" became the last workday's afternoon,
// since the Iranian work week ends on Wednesday or Thursday. "Neuroslop" is
// «کدهای بنجل هوش مصنوعی», mended by a repairman, as the picture draws him.
// The 4,000 tests end in «هیچ‌چیز را تست نکردند», which may also read as the
// actors testing nothing; both work.

import type { PoolTextMap } from '../../../pools/schema.js';

export const fa: PoolTextMap = {
  // ── 0 · who — the subject noun phrase ────────────────────────────────────
  'who.dev-dba': 'یک ادمین دیتابیس پارانوئید',
  'who.dev-junior-programmer': 'یک برنامه‌نویس جونیور که بی‌اندازه به خودش مطمئن بود',
  'who.dev-senior-developer': 'یک دولوپر سنیور که حسابی برن‌اوت شده بود',
  'who.dev-team-leader': 'یک تیم‌لید بی‌نهایت خوش‌بین',
  'who.dev-project-manager': 'یک مدیر پروژهٔ معتاد به گانت‌چارت',

  // ── 1 · withWhom — opens with «با»; slot 4 agrees with both actors ───────
  'with.dev-software-tester': 'با یک تستر که از خراب‌کاری کیف می‌کرد',
  'with.dev-infrastructure-architect': 'با یک معمار زیرساخت که فقط باکس می‌کشید',
  'with.dev-vibe-coder': 'با یک وایب‌کدر پابرهنه',
  'with.dev-ai-fleet-captain': 'با یک کاپیتان که چهل ایجنت هوش مصنوعی را هم‌زمان می‌گرداند',
  'with.dev-neuroslop-fixer': 'با یک تعمیرکار خسته و کوفتهٔ کدهای بنجل هوش مصنوعی',

  // ── 2 · where — its own place word ───────────────────────────────────────
  'where.dev-open-plan-office': 'توی یک دفتر اوپن‌اسپیس شلوغ',
  'where.dev-server-room': 'توی یک اتاق سرور یخ‌زده',
  'where.dev-meeting-room': 'سر یک جلسهٔ استندآپ که هیچ‌وقت تمام نشد',
  'where.dev-home-office': 'پشت میز آشپزخانه‌ای که اسم رسمی‌اش دفتر کار خانگی بود',
  'where.dev-hackathon': 'در یک هکاتون شبانه که تا صبح طول کشید',

  // ── 3 · when — opens the sentence; the template adds «،» ─────────────────
  'when.dev-friday-release': 'عصر آخرین روز کاری هفته، درست قبل از ریلیز',
  'when.dev-outage': 'وسط یک قطعی بزرگ روی پروداکشن',
  'when.dev-before-the-demo': 'پنج دقیقه قبل از دموی بزرگ',
  'when.dev-ai-down': 'روزی که دستیار هوش مصنوعی از کار افتاد',
  'when.dev-sprint-end': 'روز آخر اسپرینت',

  // ── 4 · did — object + simple past, 3rd person plural (-ند) ──────────────
  'did.dev-arguing-with-chatbot': 'با هوش مصنوعی سر باگی که خودش نوشته بود کلنجار رفتند',
  'did.dev-rewrite': 'کل سیستم را دو بار از صفر بازنویسی کردند',
  'did.dev-green-tests': 'چهار هزار تست ساختند که همه پاس شدند و هیچ‌چیز را تست نکردند',
  'did.dev-off-and-on': 'همه‌چیز را خاموش و دوباره روشن کردند',
  'did.dev-boxes-and-arrows': 'برای برنامه‌ریزی جلسهٔ بعدی یک جلسه گذاشتند',

  // ── 5 · why — after the verb and «،»; its own connective ─────────────────
  'why.dev-ten-x': 'تا ده برابر بهره‌ورتر شوند',
  'why.dev-ai-said-so': 'چون هوش مصنوعی گفته بود ایدهٔ درخشانی است',
  'why.dev-tech-debt': 'تا بالاخره بدهی فنی را صاف کنند',
  'why.dev-resume': 'تا توی رزومه‌شان حسابی بدرخشد',
  'why.dev-pizza': 'به خاطر پیتزای مجانی و یک استیکر',

  // ── 6 · ending — a full clause after «آخرش» ──────────────────────────────
  'end.dev-coffee-machine': 'پروداکشن خوابید و دستگاه قهوه را هم با خودش برد',
  'end.dev-ai-on-holiday': 'هوش مصنوعی پروژه را قبضه کرد و رفت مرخصی',
  'end.dev-bug-trophy': 'باگ تبدیل به فیچر شد و جایزه گرفت',
  'end.dev-rollback': 'همه‌چیز به سه‌شنبهٔ هفتهٔ قبل رول‌بک شد',
  'end.dev-backlog-tower': 'بک‌لاگ از ساختمان هم بلندتر شد',
};
