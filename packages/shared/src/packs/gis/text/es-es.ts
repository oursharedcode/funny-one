// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Spain Spanish display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-es-es-review — machine-translated stub awaiting native Spanish (Spain)
// review per CONTRIBUTING.md.
//
// Authored against the base Spanish template and its per-slot rules, which
// pools/text/es-es.ts sets out: "{0} con {1} {3} {2} {4} {5}. Al final,
// terminó con {6}." — slot 1 with no "con", slots 3 and 2 with their own
// prepositions (slot 3 is read first, back to back with slot 2), slot 4 a
// pretérito in the 3rd person singular, slot 5 with its own connective, slot 6
// a noun phrase. No slot 0, 1 or 6 says "con" again («sueña en mapas de
// calor», «que tenía 47 capas», «cargado de fotos»).
//
// For the native reviewer: the trade's words in Spain — el topógrafo (the
// field surveyor) beside el topógrafo colegiado (the licensed one, whose
// stamp signs a plan), el técnico SIG, el portamiras who holds la mira (the
// levelling staff), las estacas, el vértice geodésico (trig station), el
// cambio de datum (Spain had its own, ED50 to ETRS89), la linde and el
// lindero, digitalizar, el plóter, presentar el plano. Spain's own touches:
// «más rojo que una gamba» for sunburnt, «mangar» for pinching, «patata»,
// «tiquismiquis», «ferri», «sitio», salchichas «a la brasa» for the sausage
// sizzle, «chichones» for the lumps. Australia keeps its places under their
// Spanish names: las Montañas Azules (the Blue Mountains), la bahía de Sídney
// (spelt as the RAE does), el outback, Nueva Gales del Sur, the eucaliptos.
// Unsure: «ferri» (the RAE's) against the commoner «ferry».

import type { PoolTextMap } from '../../../pools/schema.js';

export const esEs: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': 'un cartógrafo perfeccionista',
  'who.gis-surveyor': 'un topógrafo más rojo que una gamba',
  'who.gis-spatial-analyst': 'un analista geoespacial que sueña en mapas de calor',
  'who.gis-cadastral-engineer': 'un ingeniero del catastro tiquismiquis',
  'who.gis-geodesist': 'un geodesta que sabe que la Tierra es una patata',

  // ── 1 · withWhom — no "con", the template supplies it ────────────────────
  'with.gis-specialist': 'un técnico SIG que tenía 47 capas activadas',
  'with.gis-registered-official': 'un topógrafo colegiado que estampa sellos muy oficiales',
  'with.gis-survey-technician': 'un portamiras que aguantaba la mira desde las siete de la mañana',
  'with.gis-imagery-expert': 'un experto en imágenes de satélite que hizo zoom de más',
  'with.gis-kangaroo': 'un canguro que no paraba de mangar estacas',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.gis-blue-mountains': 'al borde de un acantilado en las Montañas Azules',
  'where.gis-map-archive': 'en un sótano polvoriento lleno de viejos mapas de papel',
  'where.gis-outback': 'en pleno outback a 400 km del vértice geodésico más cercano',
  'where.gis-harbour-ferry': 'en un ferri que cruzaba la bahía de Sídney',
  'where.gis-paddock': 'en el cercado embarradísimo de un granjero',

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.gis-datum-change': 'el día en que el datum pasó de GDA94 a GDA2020',
  'when.gis-heatwave': 'una tarde de enero a 45 grados a la sombra',
  'when.gis-satellite-pass': 'mientras el satélite pasaba por encima',
  'when.gis-lodgement-deadline': 'una hora antes de que venciera el plazo para presentar el plano',
  'when.gis-lost-signal': 'en el momento en que el GPS se quedó sin señal',

  // ── 4 · did — pretérito, 3rd person singular ─────────────────────────────
  'did.gis-measuring': 'midió once veces la misma linde',
  'did.gis-digitising': 'digitalizó a mano todos los eucaliptos del estado',
  'did.gis-drone': 'estrelló un dron contra el único árbol en kilómetros a la redonda',
  'did.gis-projection': 'discutió sobre proyecciones cartográficas hasta el atardecer',
  'did.gis-hammering-peg': 'clavó a martillazos una estaca justo en el sitio equivocado',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.gis-centre-of-nsw': 'para encontrar el verdadero centro de Nueva Gales del Sur',
  'why.gis-two-millimetres': 'porque un lindero estaba desplazado dos milímetros',
  'why.gis-map-matches-ground': 'para que el mapa por fin coincidiera con el terreno',
  'why.gis-sausage-sizzle': 'por una bebida fresquita y unas salchichas a la brasa',
  'why.gis-lumpy-earth': 'con el fin de demostrar que la Tierra está llena de chichones',

  // ── 6 · ending — noun phrase after "terminó con" ─────────────────────────
  'end.gis-long-map': 'un mapa de cuarenta metros de largo recién salido del plóter',
  'end.gis-house-on-boundary': 'la noticia de que su propia casa estaba en la parcela del vecino',
  'end.gis-trig-monument': 'el viejo vértice geodésico condecorado por sus años de servicio',
  'end.gis-barbecue-photos': 'un dron de vuelta cargado de fotos de la barbacoa de alguien',
  'end.gis-ocean-gps': 'un GPS empeñado en que estaban en mitad del Pacífico',
};
