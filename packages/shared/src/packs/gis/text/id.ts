// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Indonesian display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-id-review — machine-translated stub awaiting native Indonesian review per CONTRIBUTING.md.
//
// Authored against the base Indonesian template and its per-slot rules, which
// pools/text/id.ts sets out: "{0} bersama {1} {3} {2} {4} {5}. Akhirnya,
// semuanya berakhir dengan {6}." — slot 1 with no "bersama", slots 3 and 2
// (read in that order) with their own prepositions, slot 4 an active verb,
// slot 5 opening with untuk/karena/demi/supaya/agar, slot 6 a noun phrase.
// Numbers are words, as in the base pools; the datums keep their names.
//
// For the native reviewer: the surveying words are the ones Indonesian
// surveyors and GIS people use — juru ukur, surveyor berlisensi, kadaster,
// ahli geodesi, layer, rambu ukur, citra satelit, patok, tugu triangulasi
// (the pillar hikers know from summits), datum, proyeksi peta, digitasi,
// gambar ukur (the survey drawing lodged with the land office), plotter.
// The Australian places keep their names (Blue Mountains, New South Wales,
// pedalaman Australia for the outback, Pelabuhan Sydney); gum trees are
// «pohon eukaliptus», the sausage sizzle «sosis bakar», the barbecue «acara
// bakar-bakaran». The heatwave stays in January, as the southern summer has
// it. Slot 5 avoids «akhirnya», which the template says next. Unsure:
// «zoom-nya kebablasan» (colloquial, and meant to be), «ladang» for a paddock
// (a fenced pasture), and «heatmap» against «peta panas».

import type { PoolTextMap } from '../../../pools/schema.js';

export const id: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': 'seorang kartografer yang perfeksionis',
  'who.gis-surveyor': 'seorang juru ukur yang gosong terbakar matahari',
  'who.gis-spatial-analyst': 'seorang analis spasial yang mimpinya pun berupa heatmap',
  'who.gis-cadastral-engineer': 'seorang insinyur kadaster yang rewel soal detail',
  'who.gis-geodesist': 'seorang ahli geodesi yang tahu Bumi itu berbentuk kentang',

  // ── 1 · withWhom — no "bersama", the template supplies it ────────────────
  'with.gis-specialist': 'seorang spesialis GIS dengan empat puluh tujuh layer aktif',
  'with.gis-registered-official': 'seorang surveyor berlisensi dengan stempel yang sangat resmi',
  'with.gis-survey-technician': 'seorang teknisi yang memegangi rambu ukur sejak pukul tujuh pagi',
  'with.gis-imagery-expert': 'seorang ahli citra satelit yang zoom-nya kebablasan',
  'with.gis-kangaroo': 'seekor kanguru yang terus-terusan mencuri patok ukur',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.gis-blue-mountains': 'di bibir tebing Blue Mountains',
  'where.gis-map-archive': 'di ruang bawah tanah berdebu yang penuh peta kertas tua',
  'where.gis-outback': 'di pedalaman Australia, empat ratus km dari tugu triangulasi terdekat',
  'where.gis-harbour-ferry': 'di atas feri yang menyeberangi Pelabuhan Sydney',
  'where.gis-paddock': 'di ladang petani yang beceknya bukan main',

  // ── 3 · when — its own preposition, read before slot 2 ───────────────────
  'when.gis-datum-change': 'pada hari ketika datum berganti dari GDA94 ke GDA2020',
  'when.gis-heatwave': 'pada siang hari bulan Januari bersuhu empat puluh lima derajat',
  'when.gis-satellite-pass': 'saat satelit sedang melintas di atas kepala',
  'when.gis-lodgement-deadline': 'sejam sebelum deadline penyerahan gambar ukur',
  'when.gis-lost-signal': 'persis saat GPS kehilangan sinyal',

  // ── 4 · did ──────────────────────────────────────────────────────────────
  'did.gis-measuring': 'mengukur batas yang sama sebelas kali',
  'did.gis-digitising': 'mendigitasi manual setiap pohon eukaliptus di negara bagian itu',
  'did.gis-drone': 'menabrakkan drone ke satu-satunya pohon sejauh mata memandang',
  'did.gis-projection': 'berdebat soal proyeksi peta sampai matahari terbenam',
  'did.gis-hammering-peg': 'memancangkan patok tepat di titik yang salah',

  // ── 5 · why — opens with untuk/karena/demi/supaya/agar ───────────────────
  'why.gis-centre-of-nsw': 'untuk menemukan titik pusat New South Wales yang sebenarnya',
  'why.gis-two-millimetres': 'karena ada batas yang meleset dua milimeter',
  'why.gis-map-matches-ground': 'agar peta sekali ini cocok dengan kondisi lapangan',
  'why.gis-sausage-sizzle': 'demi minuman dingin dan sosis bakar',
  'why.gis-lumpy-earth': 'supaya terbukti Bumi itu benjol-benjol',

  // ── 6 · ending — noun phrase after "berakhir dengan" ─────────────────────
  'end.gis-long-map': 'plotter yang mencetak peta sepanjang empat puluh meter',
  'end.gis-house-on-boundary': 'rumah mereka sendiri yang ternyata berdiri di tanah tetangga',
  'end.gis-trig-monument': 'tugu triangulasi tua yang dianugerahi medali pengabdian',
  'end.gis-barbecue-photos': 'drone yang pulang membawa foto acara bakar-bakaran orang lain',
  'end.gis-ocean-gps': 'GPS yang bersikeras bahwa mereka ada di tengah Samudra Pasifik',
};
