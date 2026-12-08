// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — English display texts (B-33), as the owner
// edited them on 2026-12-07. A display text is in no cache key, so it stays
// free to change after the pictures are drawn. Authored against the English
// template
//   "{0} and {1} were {2} {3}. They {4} {5}. In the end, {6}."
// and its per-slot rules (pools/text/en.ts); lowercase except acronyms and
// proper nouns. Australian spelling, unlike the base game's US English, and
// Australian settings with no agency named (owner decisions 2026-12-07).

import type { PoolTextMap } from '../../../pools/schema.js';

export const en: PoolTextMap = {
  // ── 0 · who ───────────────────────────────────────────────────────────────
  'who.gis-cartographer': 'a perfectionist cartographer',
  'who.gis-surveyor': 'a sunburnt surveyor',
  'who.gis-spatial-analyst': 'a spatial analyst who dreams in heatmaps',
  'who.gis-cadastral-engineer': 'a pedantic cadastral engineer',
  'who.gis-geodesist': 'a geodesist who knows the Earth is a potato',

  // ── 1 · withWhom — bare noun phrase; the template supplies "and" ──────────
  'with.gis-specialist': 'a GIS specialist with 47 layers switched on',
  'with.gis-registered-official': 'a registered surveyor with a very official stamp',
  'with.gis-survey-technician': 'a survey technician holding the staff since 7 am',
  'with.gis-imagery-expert': 'an imagery specialist who zoomed in too far',
  'with.gis-kangaroo': 'a kangaroo who kept pinching the survey pegs',

  // ── 2 · where — carries its own preposition ──────────────────────────────
  'where.gis-blue-mountains': 'on a cliff edge in the Blue Mountains',
  'where.gis-map-archive': 'in a dusty basement full of old paper maps',
  'where.gis-outback': 'in the outback, 400 km from the nearest trig',
  'where.gis-harbour-ferry': 'on a ferry crossing Sydney Harbour',
  'where.gis-paddock': "in a farmer's very muddy paddock",

  // ── 3 · when ─────────────────────────────────────────────────────────────
  'when.gis-datum-change': 'the day the datum changed from GDA94 to GDA2020',
  'when.gis-heatwave': 'on a 45-degree January afternoon',
  'when.gis-satellite-pass': 'while the satellite was passing overhead',
  'when.gis-lodgement-deadline': 'an hour before the plan was due for lodgement',
  'when.gis-lost-signal': 'the moment the GPS lost its signal',

  // ── 4 · did — simple past, plural ────────────────────────────────────────
  'did.gis-measuring': 'measured the same boundary eleven times',
  'did.gis-digitising': 'digitised every gum tree in the state by hand',
  'did.gis-drone': 'flew a drone into the only tree for miles',
  'did.gis-projection': 'argued about map projections until sunset',
  'did.gis-hammering-peg': 'hammered a survey peg into exactly the wrong spot',

  // ── 5 · why — opens with a connective ────────────────────────────────────
  'why.gis-centre-of-nsw': 'to find the true centre of New South Wales',
  'why.gis-two-millimetres': 'because a boundary was off by two millimetres',
  'why.gis-map-matches-ground': 'so that the map would finally match the ground',
  'why.gis-sausage-sizzle': 'for a cold drink and a sausage sizzle',
  'why.gis-lumpy-earth': 'in order to prove the Earth is lumpy',

  // ── 6 · ending — reads after "In the end, " ──────────────────────────────
  'end.gis-long-map': 'the plotter printed the map forty metres long',
  'end.gis-house-on-boundary': "their own house turned out to be on the neighbour's land",
  'end.gis-trig-monument': 'the old trig station got a medal for long service',
  'end.gis-barbecue-photos': "the drone came back with photos of somebody's barbecue",
  'end.gis-ocean-gps': 'the GPS insisted they were in the middle of the Pacific',
};
