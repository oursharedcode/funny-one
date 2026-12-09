// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Swahili display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-sw-review — machine-translated stub awaiting native Swahili review per CONTRIBUTING.md.
//
// Authored against the base Swahili template and its per-slot rules, which
// pools/text/sw.ts sets out: "{0} na {1} walikuwa {2} {3}. Kisha {4} {5}.
// Mwishowe, {6}." — slot 0's modifiers in class 1/2 agreement, slot 1 with no
// "pamoja na", slot 2 with its own locative, slot 3 a time phrase, slot 4 a
// wali- verb, slot 5 opening with ili / kwa sababu / kwa ajili ya, slot 6 a
// full clause. Numbers are words and clock time is Swahili time («saa moja
// asubuhi» = 7 am), as in the base pools; the datums keep their names. No
// lead ends on a noun that the template's «na» would seem to extend («kwa jua
// kali na …» would read "burnt by the sun and by …"): each closes on a verb or
// adverb («hadi kubabuka», «usingizini», «kwa makini»). The geodesist's «… ni
// kiazi na …» is the exception, as the English has the same ring.
//
// For the native reviewer: the surveying words are the ones East African
// surveyors use — mpima ardhi, mchora ramani, mipaka ya ardhi, vigingi vya
// upimaji, fimbo (the levelling staff), picha za setilaiti, tabaka (GIS
// layers), makadirio ya ramani (map projections), datum, nguzo ya upimaji
// (the trig pillar). The Australian places keep their names (Blue Mountains,
// New South Wales, Bandari ya Sydney); the outback is «nyika», gum trees
// «mikaratusi», as East Africa calls the eucalyptus, the barbecue «nyama
// choma», the sausage sizzle «soseji za kuchoma». The heatwave stays in
// January, the southern summer. Unsure: «jiodesia» for geodesy, «printa
// kubwa» for the plotter, «mhandisi wa mipaka ya ardhi» for a cadastral
// engineer, and «kivuko» (Tanzania) against «feri» (Kenya) for the ferry.

import type { PoolTextMap } from '../../../pools/schema.js';

export const sw: PoolTextMap = {
  // ── 0 · who — class 1/2 agreement ────────────────────────────────────────
  'who.gis-cartographer': 'mchora ramani asiyevumilia kosa hata dogo',
  'who.gis-surveyor': 'mpima ardhi aliyechomwa na jua hadi kubabuka',
  'who.gis-spatial-analyst': 'mchambuzi wa data za kijiografia anayeota ramani za joto usingizini',
  'who.gis-cadastral-engineer': 'mhandisi wa mipaka ya ardhi anayehesabu kila milimita kwa makini',
  'who.gis-geodesist': 'mtaalamu wa jiodesia anayejua kuwa Dunia ni kiazi',

  // ── 1 · withWhom — the template supplies "na" ────────────────────────────
  'with.gis-specialist': 'mtaalamu wa GIS mwenye tabaka arobaini na saba zilizowashwa',
  'with.gis-registered-official': 'mpima ardhi aliyesajiliwa mwenye muhuri rasmi kabisa',
  'with.gis-survey-technician': 'fundi wa upimaji aliyeshikilia fimbo tangu saa moja asubuhi',
  'with.gis-imagery-expert': 'mtaalamu wa picha za setilaiti aliyezikuza kupindukia',
  'with.gis-kangaroo': 'kangaruu asiyeacha kuiba vigingi vya upimaji',

  // ── 2 · where — its own locative ─────────────────────────────────────────
  'where.gis-blue-mountains': 'ukingoni mwa genge huko Blue Mountains',
  'where.gis-map-archive': 'katika ghala la chini ya ardhi lililojaa vumbi na ramani kuukuu',
  'where.gis-outback': 'nyikani, kilomita mia nne kutoka nguzo ya upimaji ya karibu zaidi',
  'where.gis-harbour-ferry': 'kwenye kivuko kinachovuka Bandari ya Sydney',
  'where.gis-paddock': 'kwenye shamba la mkulima lililojaa matope tele',

  // ── 3 · when — after slot 2 ──────────────────────────────────────────────
  'when.gis-datum-change': 'siku datum ilipobadilika kutoka GDA94 hadi GDA2020',
  'when.gis-heatwave': 'mchana wa Januari wenye joto la nyuzi arobaini na tano',
  'when.gis-satellite-pass': 'wakati setilaiti ilipokuwa ikipita juu yao',
  'when.gis-lodgement-deadline': 'saa moja kabla ya muda wa mwisho wa kuwasilisha ramani',
  'when.gis-lost-signal': 'pale tu GPS ilipopoteza ishara',

  // ── 4 · did — wali- + verb ───────────────────────────────────────────────
  'did.gis-measuring': 'walipima mpaka ule ule mara kumi na moja',
  'did.gis-digitising': 'walichora kidijitali kwa mkono kila mkaratusi wa jimbo zima',
  'did.gis-drone': 'waligongesha droni kwenye mti pekee uliokuwepo eneo lote',
  'did.gis-projection': 'walibishana kuhusu makadirio ya ramani hadi jua lilipozama',
  'did.gis-hammering-peg': 'waligongelea kigingi cha upimaji mahali pasipotakiwa kabisa',

  // ── 5 · why — opens with ili / kwa sababu / kwa ajili ya ─────────────────
  'why.gis-centre-of-nsw': 'ili kupata kitovu halisi cha jimbo la New South Wales',
  'why.gis-two-millimetres': 'kwa sababu mpaka mmoja ulikosewa kwa milimita mbili',
  'why.gis-map-matches-ground': 'ili hatimaye ramani ilingane na ardhi halisi',
  'why.gis-sausage-sizzle': 'kwa ajili ya kinywaji baridi na soseji za kuchoma',
  'why.gis-lumpy-earth': 'ili kuthibitisha kuwa Dunia ina mabonge',

  // ── 6 · ending — full clause ─────────────────────────────────────────────
  'end.gis-long-map': 'printa kubwa ilichapisha ramani yenye urefu wa mita arobaini',
  'end.gis-house-on-boundary': 'kumbe nyumba yao wenyewe ilikuwa kwenye ardhi ya jirani',
  'end.gis-trig-monument': 'nguzo kongwe ya upimaji ilitunukiwa nishani ya utumishi mrefu',
  'end.gis-barbecue-photos': 'droni ilirudi na picha za nyama choma ya mtu fulani',
  'end.gis-ocean-gps': 'GPS ilisisitiza kuwa wako katikati ya Bahari ya Pasifiki',
};
