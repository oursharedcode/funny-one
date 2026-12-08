// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — option ids and English fragments (B-33, a free
// professional pack; owner decisions 2026-12-07). **Frozen 2026-12-07**, on the
// owner's approval of the 1-cent test's pictures, before the 650 are drawn:
// an id is the wire format (DD-1) and a fragment part of a picture's cache key
// (DD-4), so neither may change now — as chr26's could not after Step 114.
//
// Every chr26 rule holds (../chr26/options.ts); see ../dev/options.ts for the
// list. B-33's own: Australian, mostly NSW, but no agency is named and no logo
// drawn (owner decision 2026-12-07); work-safe; English only.
//
// Display text and fragment may differ on purpose: "a registered surveyor" is
// drawn as an official with a stamp, and "an imagery specialist" as an expert
// with a satellite dish, because the lead "surveyor" and the companion
// "GIS specialist" already own those head nouns. No place has a trig pillar
// standing in it: the pillar belongs to an ending ("the old trig station got
// a medal").
//
// The 1-cent test (B-33 step 2, 2026-12-07; Flux Schnell, steps 4) re-worded
// two characters, whose first scene merged into one person: the engineer
// gained a brown vest and the imagery expert a space suit (clean twice). The
// ending "the map was printed upside down" became the long map, the
// owner's pick: Flux never drew a map upside down in four tries; the long
// map drew in all four places tried.

import type { PackPools } from '../schema.js';

export const GIS_POOLS: PackPools = {
  // ── 0 · who — the leads ───────────────────────────────────────────────────
  0: [
    {
      id: 'who.gis-cartographer',
      promptEn: 'a cartographer in a green beret with a giant quill pen',
    },
    {
      id: 'who.gis-surveyor',
      promptEn: 'a sunburnt surveyor in an orange hi-vis vest with a tripod',
    },
    {
      id: 'who.gis-spatial-analyst',
      promptEn: 'an analyst in a purple cardigan amid floating charts',
    },
    {
      id: 'who.gis-cadastral-engineer',
      promptEn: 'an engineer in a white hard hat, bow tie and brown vest',
    },
    {
      id: 'who.gis-geodesist',
      promptEn: 'a scientist in a tweed jacket hugging a potato-shaped globe',
    },
  ],

  // ── 1 · withWhom — the companions ────────────────────────────────────────
  1: [
    {
      id: 'with.gis-specialist',
      promptEn: 'a specialist in a teal shirt juggling glowing map layers',
    },
    {
      id: 'with.gis-registered-official',
      promptEn: 'a stern official in a navy suit with a giant rubber stamp',
    },
    {
      id: 'with.gis-survey-technician',
      promptEn: 'a lanky technician in a yellow cap with a striped staff',
    },
    {
      id: 'with.gis-imagery-expert',
      promptEn: 'an expert in a silver space suit holding a satellite dish',
    },
    {
      id: 'with.gis-kangaroo',
      promptEn: 'a cheeky kangaroo with a pouch full of stolen wooden pegs',
    },
  ],

  // ── 2 · where — reads after "in"; no trig pillar ─────────────────────────
  2: [
    {
      id: 'where.gis-blue-mountains',
      promptEn: 'a misty clifftop above a blue eucalyptus valley',
    },
    {
      id: 'where.gis-map-archive',
      promptEn: 'a dusty basement archive stacked with old paper maps',
    },
    {
      id: 'where.gis-outback',
      promptEn: 'a red-dirt outback plain under a huge sky',
    },
    {
      id: 'where.gis-harbour-ferry',
      promptEn: 'a green and yellow ferry deck on sparkling blue water',
    },
    {
      id: 'where.gis-paddock',
      promptEn: 'a muddy farm paddock with a crooked wire fence',
    },
  ],

  // ── 3 · when — prose only ────────────────────────────────────────────────
  3: [
    { id: 'when.gis-datum-change' },
    { id: 'when.gis-heatwave' },
    { id: 'when.gis-satellite-pass' },
    { id: 'when.gis-lodgement-deadline' },
    { id: 'when.gis-lost-signal' },
  ],

  // ── 4 · did — "are" + gerund ─────────────────────────────────────────────
  4: [
    {
      id: 'did.gis-measuring',
      promptEn: 'are measuring a tiny fence post with a giant tape measure',
    },
    {
      id: 'did.gis-digitising',
      promptEn: 'are tracing every tree on a huge glowing map',
    },
    {
      id: 'did.gis-drone',
      promptEn: 'are flying a wobbly drone straight at a lone gum tree',
    },
    {
      id: 'did.gis-projection',
      promptEn: 'are tugging a giant world map from both sides',
    },
    {
      id: 'did.gis-hammering-peg',
      promptEn: 'are hammering a huge wooden peg into the ground',
    },
  ],

  // ── 5 · why — prose only ─────────────────────────────────────────────────
  5: [
    { id: 'why.gis-centre-of-nsw' },
    { id: 'why.gis-two-millimetres' },
    { id: 'why.gis-map-matches-ground' },
    { id: 'why.gis-sausage-sizzle' },
    { id: 'why.gis-lumpy-earth' },
  ],

  // ── 6 · ending — prose, and drawn as an aftermath ────────────────────────
  6: [
    {
      id: 'end.gis-long-map',
      aftermathEn:
        'an absurdly long paper map unrolled along the ground, stretching off into the distance',
    },
    {
      id: 'end.gis-house-on-boundary',
      aftermathEn: 'a little house cut in half by a bright painted boundary line',
    },
    {
      id: 'end.gis-trig-monument',
      aftermathEn: 'a white survey pillar on a red velvet pedestal with a medal and a ribbon',
    },
    {
      id: 'end.gis-barbecue-photos',
      aftermathEn: 'a crashed drone upside down beside a smoking barbecue and a dropped sausage',
    },
    {
      id: 'end.gis-ocean-gps',
      aftermathEn: 'a toppled tripod and a dropped screen showing a pin in the middle of the ocean',
    },
  ],
};
