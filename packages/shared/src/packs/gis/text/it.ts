// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Italian display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-it-review — machine-translated stub awaiting native Italian review per CONTRIBUTING.md.
//
// Authored against the base Italian template and its per-slot rules, which
// pools/text/it.ts sets out: "{0} con {1} {3} {2} {4} {5}. Alla fine, è finita
// con {6}." — slot 1 with no "con", slots 3 and 2 with their own prepositions
// (slot 3 is read first, back to back with slot 2), slot 4 a passato remoto in
// the 3rd person singular, slot 5 with its own connective, slot 6 a noun
// phrase. No slot 1 or 6 says "con" again ("dal timbro", "pieno di foto").
//
// For the native reviewer: the trade's Italian words — il topografo (the
// field surveyor) beside il geometra iscritto all'albo (the licensed one,
// whose stamp signs a plan), il canneggiatore who holds la stadia (the
// levelling staff), i picchetti, il vertice trigonometrico (trig station), il
// datum, i layer of a GIS, digitalizzare, il plotter, la planimetria to be
// deposited. Local touches: «rosso come un gambero» for sunburnt, «fregare»
// for pinching, «litigò» for the two arguing with each other, a «grigliata
// di salsicce» for the sausage sizzle. Australia keeps its places under their
// Italian names: le Montagne Blu (the Blue Mountains), la baia di Sydney,
// l'outback, il Nuovo Galles del Sud, the eucalipti. Unsure: «canneggiatore»
// is the exact trade word but may need its clause to explain it to players;
// «tecnico» would be plainer.

import type { PoolTextMap } from '../../../pools/schema.js';

export const it: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': 'un cartografo perfezionista',
  'who.gis-surveyor': 'un topografo rosso come un gambero',
  'who.gis-spatial-analyst': 'un analista geospaziale che sogna in heatmap',
  'who.gis-cadastral-engineer': 'un ingegnere catastale pignolo',
  'who.gis-geodesist': 'un geodeta che sa che la Terra è una patata',

  // ── 1 · withWhom — no "con", the template supplies it ────────────────────
  'with.gis-specialist': 'un esperto GIS che teneva accesi 47 layer',
  'with.gis-registered-official': "un geometra iscritto all'albo dal timbro molto ufficiale",
  'with.gis-survey-technician': 'un canneggiatore che reggeva la stadia dalle sette di mattina',
  'with.gis-imagery-expert': 'uno specialista di immagini satellitari che aveva zoomato troppo',
  'with.gis-kangaroo': 'un canguro che continuava a fregare i picchetti',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.gis-blue-mountains': 'sul ciglio di uno strapiombo nelle Montagne Blu',
  'where.gis-map-archive': 'in uno scantinato polveroso pieno di vecchie mappe di carta',
  'where.gis-outback': "nell'outback a 400 km dal vertice trigonometrico più vicino",
  'where.gis-harbour-ferry': 'su un traghetto che attraversava la baia di Sydney',
  'where.gis-paddock': 'nel pascolo fangosissimo di un contadino',

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.gis-datum-change': 'il giorno in cui il datum passò da GDA94 a GDA2020',
  'when.gis-heatwave': "un pomeriggio di gennaio a 45 gradi all'ombra",
  'when.gis-satellite-pass': 'mentre il satellite passava sopra le loro teste',
  'when.gis-lodgement-deadline': "un'ora prima della scadenza per depositare la planimetria",
  'when.gis-lost-signal': "nell'istante in cui il GPS perse il segnale",

  // ── 4 · did — passato remoto, 3rd person singular ────────────────────────
  'did.gis-measuring': 'misurò undici volte lo stesso confine',
  'did.gis-digitising': 'digitalizzò a mano ogni eucalipto dello stato',
  'did.gis-drone': "schiantò un drone contro l'unico albero nel raggio di chilometri",
  'did.gis-projection': 'litigò sulle proiezioni cartografiche fino al tramonto',
  'did.gis-hammering-peg': 'piantò a martellate un picchetto proprio nel punto sbagliato',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.gis-centre-of-nsw': 'per trovare il vero centro del Nuovo Galles del Sud',
  'why.gis-two-millimetres': 'perché un confine era spostato di due millimetri',
  'why.gis-map-matches-ground': 'perché la mappa corrispondesse finalmente al terreno',
  'why.gis-sausage-sizzle': 'per una bibita fresca e una grigliata di salsicce',
  'why.gis-lumpy-earth': 'allo scopo di dimostrare che la Terra è bitorzoluta',

  // ── 6 · ending — noun phrase after "è finita con" ────────────────────────
  'end.gis-long-map': 'una mappa lunga quaranta metri uscita dal plotter',
  'end.gis-house-on-boundary': 'la scoperta che la loro stessa casa era sul terreno del vicino',
  'end.gis-trig-monument': 'una medaglia alla carriera per il vecchio vertice trigonometrico',
  'end.gis-barbecue-photos': 'un drone rientrato pieno di foto del barbecue di qualcuno',
  'end.gis-ocean-gps': 'un GPS che giurava che fossero in mezzo al Pacifico',
};
