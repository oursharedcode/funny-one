// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — German display texts (B-36), machine-drafted
// for Step 145 from the owner's English (en.ts).
// needs-de-review — machine-translated stub awaiting native German review per CONTRIBUTING.md.
//
// Authored against the base German template and its per-slot rules, which
// pools/text/de.ts sets out: "{0} mit {1} {3} {2} {4} {5}. Am Ende endete es
// mit {6}." — slot 1 a bare dative (no "mit"), slots 2 and 3 with their own
// prepositions (slot 3 is read first), slot 4 the only finite verb (past,
// plural), slot 5 with its own connective, slot 6 a dative noun phrase, so the
// ending card shows the template's whole last sentence (D1 A, Step 118).
// Slots 0–4 carry no comma — no relative clause or aside, which the template
// would leave unclosed before the next slot; participles and "mit" phrases
// stand in. Slot 5 prefers "um … zu", "für" and "wegen" to "weil" and "damit".
//
// For the native reviewer: surveyors' and GIS words as a German office uses
// them — Vermesser, Geodät, Katasteringenieur, Messgehilfe with his
// Messlatte (never «Latte» alone, for its slang), Fernerkundler for the
// imagery specialist, Layer, Lageplan and Abgabeschluss for the lodgement,
// «Umstellung» for the datum change (as of Germany's switch to ETRS89), the
// geoid's «Kartoffelform» (the Potsdam gravity potato), the trig as a
// «trigonometrischer Punkt» and its pillar a «Vermessungspfeiler». The
// registered surveyor is an «öffentlich bestellter Vermessungsingenieur»,
// after Germany's ÖbVI, so the lead «Vermesser» keeps his own noun; Austria
// and Switzerland title theirs otherwise, and «zugelassen» would do if it
// jars in Australia. Australian names stay as German writes them: Blue
// Mountains, Outback, New South Wales, Hafen von Sydney; the paddock is a
// «Koppel» and the sausage sizzle «eine Wurst vom Grill».

import type { PoolTextMap } from '../../../pools/schema.js';

export const de: PoolTextMap = {
  // ── 0 · who — nominative ─────────────────────────────────────────────────
  'who.gis-cartographer': 'ein perfektionistischer Kartograf',
  'who.gis-surveyor': 'ein sonnenverbrannter Vermesser',
  'who.gis-spatial-analyst': 'ein in Heatmaps träumender Geodatenanalyst',
  'who.gis-cadastral-engineer': 'ein pedantischer Katasteringenieur',
  'who.gis-geodesist': 'ein von der Kartoffelform der Erde überzeugter Geodät',

  // ── 1 · withWhom — dative, the template supplies "mit" ───────────────────
  'with.gis-specialist': 'einem GIS-Spezialisten mit 47 eingeschalteten Layern',
  'with.gis-registered-official':
    'einem öffentlich bestellten Vermessungsingenieur mit Amtsstempel',
  'with.gis-survey-technician': 'einem Messgehilfen mit Messlatte im Dauereinsatz seit sieben Uhr',
  'with.gis-imagery-expert': 'einem Fernerkundler mit viel zu viel Zoom',
  'with.gis-kangaroo': 'einem Känguru mit einem Beutel voller geklauter Pflöcke',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.gis-blue-mountains': 'am Klippenrand in den Blue Mountains',
  'where.gis-map-archive': 'in einem staubigen Keller voller alter Papierkarten',
  'where.gis-outback': 'im Outback in 400 km Entfernung vom nächsten trigonometrischen Punkt',
  'where.gis-harbour-ferry': 'auf einer Fähre über den Hafen von Sydney',
  'where.gis-paddock': 'auf der sehr schlammigen Koppel eines Farmers',

  // ── 3 · when — its own preposition, read before slot 2 ───────────────────
  'when.gis-datum-change': 'am Tag der Umstellung von GDA94 auf GDA2020',
  'when.gis-heatwave': 'an einem 45 Grad heißen Januarnachmittag',
  'when.gis-satellite-pass': 'während eines Satellitenüberflugs',
  'when.gis-lodgement-deadline': 'eine Stunde vor Abgabeschluss für den Lageplan',
  'when.gis-lost-signal': 'genau im Moment des GPS-Signalverlusts',

  // ── 4 · did — finite, past, plural ───────────────────────────────────────
  'did.gis-measuring': 'vermaßen dieselbe Grenze elfmal',
  'did.gis-digitising': 'digitalisierten jeden Eukalyptus im ganzen Bundesstaat von Hand',
  'did.gis-drone': 'setzten eine Drohne in den einzigen Baum weit und breit',
  'did.gis-projection': 'stritten bis Sonnenuntergang über Kartenprojektionen',
  'did.gis-hammering-peg': 'schlugen einen Vermessungspflock exakt an der falschen Stelle ein',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.gis-centre-of-nsw': 'um den wahren Mittelpunkt von New South Wales zu finden',
  'why.gis-two-millimetres': 'wegen einer um zwei Millimeter verschobenen Grenze',
  'why.gis-map-matches-ground': 'für eine Karte, die endlich zum Gelände passt',
  'why.gis-sausage-sizzle': 'für ein kühles Getränk und eine Wurst vom Grill',
  'why.gis-lumpy-earth': 'um zu beweisen, dass die Erde bucklig ist',

  // ── 6 · ending — dative noun phrase after "mit" ──────────────────────────
  'end.gis-long-map': 'einer vierzig Meter langen Karte aus dem Plotter',
  'end.gis-house-on-boundary': 'der Erkenntnis, dass ihr eigenes Haus auf Nachbars Grund steht',
  'end.gis-trig-monument': 'einer Medaille zum Dienstjubiläum des alten Vermessungspfeilers',
  'end.gis-barbecue-photos': 'einer Drohne, die mit Fotos von einer fremden Grillparty zurückkam',
  'end.gis-ocean-gps': 'einem GPS, das felsenfest behauptete, sie seien mitten im Pazifik',
};
