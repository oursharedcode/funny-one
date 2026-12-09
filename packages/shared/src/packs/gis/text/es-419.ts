// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Latin American Spanish display texts (B-36),
// machine-drafted for Step 145 from the owner's English (en.ts).
// needs-es-419-review — machine-translated stub awaiting native Spanish (LatAm) review per CONTRIBUTING.md.
//
// Authored against the base Spanish template and its per-slot rules, which
// pools/text/es-419.ts sets out: "{0} con {1} {3} {2} {4} {5}. Al final,
// terminó con {6}." — slot 1 with no "con", slots 3 and 2 with their own
// prepositions (slot 3 is read first, back to back with slot 2), slot 4 a
// pretérito in the 3rd person singular, slot 5 with its own connective, slot 6
// a noun phrase. No slot 0, 1 or 6 says "con" again («sueña en heatmaps»,
// «que tenía 47 capas», «lleno de fotos»).
//
// For the native reviewer: the trade's words in neutral Latin American
// Spanish — el topógrafo (the field surveyor) beside el agrimensor certificado
// (the licensed one, whose stamp signs a plan), el especialista SIG, the
// técnico who holds la mira (the levelling staff), las estacas, el vértice
// geodésico (trig station), el datum, el lindero, digitalizar, el plotter,
// entregar el plano. The region's own touches, apart from es-es: «rojo como
// un camarón» for sunburnt, «papa», «potrero» for the paddock (a fenced
// pasture, just what the picture draws), «lodo», «robarse», «prendidas»,
// «satelitales», «corrido» for a shifted boundary, salchichas «asadas» and a
// «parrillada» for the sausage sizzle and the barbecue. Australia keeps its
// places under their Spanish names: las Montañas Azules (the Blue Mountains),
// la bahía de Sídney (spelt as the Academies do), el outback, Nueva Gales del
// Sur, the eucaliptos. Unsure: «agrimensor» and «mira» vary by country (Mexico
// says «perito topógrafo» and «estadal»).

import type { PoolTextMap } from '../../../pools/schema.js';

export const es419: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': 'un cartógrafo perfeccionista',
  'who.gis-surveyor': 'un topógrafo rojo como un camarón',
  'who.gis-spatial-analyst': 'un analista geoespacial que sueña en heatmaps',
  'who.gis-cadastral-engineer': 'un ingeniero catastral quisquilloso',
  'who.gis-geodesist': 'un geodesta que sabe que la Tierra es una papa',

  // ── 1 · withWhom — no "con", the template supplies it ────────────────────
  'with.gis-specialist': 'un especialista SIG que tenía 47 capas prendidas',
  'with.gis-registered-official': 'un agrimensor certificado que pone sellos muy oficiales',
  'with.gis-survey-technician': 'un técnico que sostenía la mira desde las siete de la mañana',
  'with.gis-imagery-expert': 'un experto en imágenes satelitales que hizo demasiado zoom',
  'with.gis-kangaroo': 'un canguro que no dejaba de robarse las estacas',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.gis-blue-mountains': 'al borde de un precipicio en las Montañas Azules',
  'where.gis-map-archive': 'en un sótano polvoriento lleno de mapas viejos de papel',
  'where.gis-outback': 'en pleno outback a 400 km del vértice geodésico más cercano',
  'where.gis-harbour-ferry': 'en un ferry que cruzaba la bahía de Sídney',
  'where.gis-paddock': 'en el potrero lleno de lodo de un granjero',

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.gis-datum-change': 'el día que el datum cambió de GDA94 a GDA2020',
  'when.gis-heatwave': 'una tarde de enero a 45 grados a la sombra',
  'when.gis-satellite-pass': 'mientras el satélite les pasaba por encima',
  'when.gis-lodgement-deadline': 'una hora antes de que venciera el plazo para entregar el plano',
  'when.gis-lost-signal': 'en el instante en que el GPS perdió la señal',

  // ── 4 · did — pretérito, 3rd person singular ─────────────────────────────
  'did.gis-measuring': 'midió once veces el mismo límite',
  'did.gis-digitising': 'digitalizó a mano cada eucalipto del estado',
  'did.gis-drone': 'chocó un dron contra el único árbol en kilómetros a la redonda',
  'did.gis-projection': 'discutió sobre proyecciones cartográficas hasta que se puso el sol',
  'did.gis-hammering-peg': 'clavó a martillazos una estaca justo en el lugar equivocado',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.gis-centre-of-nsw': 'para encontrar el verdadero centro de Nueva Gales del Sur',
  'why.gis-two-millimetres': 'porque un lindero estaba corrido dos milímetros',
  'why.gis-map-matches-ground': 'para que el mapa por fin cuadrara con el terreno',
  'why.gis-sausage-sizzle': 'por una bebida bien fría y unas salchichas asadas',
  'why.gis-lumpy-earth': 'con el fin de demostrar que la Tierra está llena de bultos',

  // ── 6 · ending — noun phrase after "terminó con" ─────────────────────────
  'end.gis-long-map': 'un mapa de cuarenta metros de largo salido del plotter',
  'end.gis-house-on-boundary': 'la noticia de que su propia casa estaba en el terreno del vecino',
  'end.gis-trig-monument': 'una medalla por años de servicio para el viejo vértice geodésico',
  'end.gis-barbecue-photos': 'un dron que regresó lleno de fotos de la parrillada de alguien',
  'end.gis-ocean-gps': 'un GPS que juraba que estaban en medio del Pacífico',
};
