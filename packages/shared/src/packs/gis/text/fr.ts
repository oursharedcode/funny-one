// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — French display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-fr-review — machine-translated stub awaiting native French review per CONTRIBUTING.md.
//
// Authored against the base French template and its per-slot rules, which
// pools/text/fr.ts sets out: "{0} avec {1} {3} {2} a {4} {5}. Finalement, ça
// s'est terminé par {6}." — slot 1 with no "avec", slots 3 and 2 with their
// own prepositions (slot 3 is read first, back to back with slot 2), slot 4 a
// bare past participle after the template's "a" (so never a verb taking
// "être"), slot 5 with its own connective, slot 6 a noun phrase. No slot 1
// says "avec" again ("aux 47 couches", "au tampon"), and slot 2 has no comma
// the following "a" would leave hanging.
//
// For the native reviewer: the trade's French words — géomètre (the field
// surveyor) beside géomètre-expert (the licensed one, whose stamp signs a
// plan), géomaticien (GIS specialist), technicien topo, la mire (the levelling
// staff), les piquets, la borne géodésique (trig station), le référentiel
// (datum), digitaliser, le traceur (plotter), le dépôt du plan (lodgement).
// Local touches: «rouge comme une écrevisse» for sunburnt, «piquer les
// piquets» for pinching the pegs, «la médaille du travail» for the
// long-service medal, «à l'ombre» for the 45 degrees. Australia keeps its
// places under their French names: les montagnes Bleues (the Blue Mountains;
// travel writing often keeps the English), la baie de Sydney, l'outback, la
// Nouvelle-Galles du Sud, the eucalyptus. Unsure: the sausage sizzle is a
// plain «saucisse grillée», since France has no such charity barbecue.

import type { PoolTextMap } from '../../../pools/schema.js';

export const fr: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': 'un cartographe perfectionniste',
  'who.gis-surveyor': 'un géomètre rouge comme une écrevisse',
  'who.gis-spatial-analyst': 'un analyste géospatial qui rêve en heatmaps',
  'who.gis-cadastral-engineer': 'un ingénieur du cadastre pointilleux',
  'who.gis-geodesist': 'un géodésien qui sait que la Terre est une patate',

  // ── 1 · withWhom — no "avec", the template supplies it ───────────────────
  'with.gis-specialist': 'un géomaticien aux 47 couches affichées',
  'with.gis-registered-official': 'un géomètre-expert au tampon très officiel',
  'with.gis-survey-technician': 'un technicien topo qui tenait la mire depuis sept heures du matin',
  'with.gis-imagery-expert': 'un expert en imagerie satellite qui a zoomé trop loin',
  'with.gis-kangaroo': "un kangourou qui n'arrêtait pas de piquer les piquets",

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.gis-blue-mountains': "au bord d'une falaise dans les montagnes Bleues",
  'where.gis-map-archive': 'dans un sous-sol poussiéreux rempli de vieilles cartes papier',
  'where.gis-outback': "dans l'outback à 400 km de toute borne géodésique",
  'where.gis-harbour-ferry': 'sur un ferry qui traversait la baie de Sydney',
  'where.gis-paddock': "dans le pré très boueux d'un fermier",

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.gis-datum-change': 'le jour où le référentiel est passé de GDA94 à GDA2020',
  'when.gis-heatwave': "un après-midi de janvier par 45 degrés à l'ombre",
  'when.gis-satellite-pass': "pendant que le satellite passait au-dessus d'eux",
  'when.gis-lodgement-deadline': 'une heure avant la date limite de dépôt du plan',
  'when.gis-lost-signal': "à l'instant où le GPS a perdu le signal",

  // ── 4 · did — past participle after "a" ──────────────────────────────────
  'did.gis-measuring': 'mesuré onze fois la même limite de propriété',
  'did.gis-digitising': "digitalisé à la main chaque eucalyptus de tout l'État",
  'did.gis-drone': 'crashé un drone dans le seul arbre à des kilomètres à la ronde',
  'did.gis-projection': "débattu de projections cartographiques jusqu'au coucher du soleil",
  'did.gis-hammering-peg': 'enfoncé un piquet à coups de masse pile au mauvais endroit',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.gis-centre-of-nsw': 'pour trouver le vrai centre de la Nouvelle-Galles du Sud',
  'why.gis-two-millimetres': "parce qu'une limite était décalée de deux millimètres",
  'why.gis-map-matches-ground': 'pour que la carte corresponde enfin au terrain',
  'why.gis-sausage-sizzle': 'pour une boisson fraîche et une saucisse grillée',
  'why.gis-lumpy-earth': 'afin de prouver que la Terre est toute cabossée',

  // ── 6 · ending — noun phrase after "terminé par" ─────────────────────────
  'end.gis-long-map': 'un traceur qui a imprimé une carte de quarante mètres de long',
  'end.gis-house-on-boundary': 'la preuve que leur propre maison était sur le terrain du voisin',
  'end.gis-trig-monument': 'la médaille du travail pour la vieille borne géodésique',
  'end.gis-barbecue-photos': "un drone revenu avec des photos du barbecue de quelqu'un",
  'end.gis-ocean-gps': "un GPS qui jurait qu'ils étaient en plein Pacifique",
};
