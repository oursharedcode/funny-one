// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Brazilian Portuguese display texts (B-36),
// machine-drafted for Step 145 from the owner's English (en.ts).
// needs-pt-br-review — machine-translated stub awaiting native Portuguese (Brazil) review per CONTRIBUTING.md.
//
// Authored against the base Portuguese template and its per-slot rules, which
// pools/text/pt-br.ts sets out: "{0} com {1} {3} {2} {4} {5}. No final,
// terminou com {6}." — slot 1 with no "com", slots 3 and 2 with their own
// prepositions (slot 3 is read first, back to back with slot 2), slot 4 a
// pretérito perfeito in the 3rd person singular, slot 5 with its own
// connective, slot 6 a noun phrase. No slot 1 or 6 says "com" again («que
// deixou 47 camadas ligadas», «cheio de fotos»).
//
// For the native reviewer: the trade's words in Brazil — o topógrafo (the
// field surveyor) beside o agrimensor credenciado (the licensed one, whose
// stamp signs a plan), o especialista em geoprocessamento (Brazil's name for
// GIS), the técnico who holds a mira (the levelling staff), as estacas, o
// marco geodésico (trig station), o datum (Brazil had its own change, SAD69
// to SIRGAS2000), a divisa, vetorizar (the trade's verb for digitising), o
// plotter, protocolar a planta (lodging the plan). Brazil's own touches:
// «vermelho feito camarão» for sunburnt, «surrupiando» for pinching, «bate
// carimbos», «bater com o terreno», «calombos», and a «pão com linguiça» for
// the sausage sizzle, which is just what one is. Australia keeps its places
// under their Portuguese names: as Montanhas Azuis (the Blue Mountains), a
// baía de Sydney, o sertão australiano, Nova Gales do Sul, the eucaliptos.
// The outback is «sertão australiano», not «outback», which calls up a
// steakhouse chain to Brazilian ears (the drafter's doubt, settled by the lead
// agent: no brand, even by echo). Unsure: «ferry» against «barca» (Rio) or
// «balsa» (which carries cars).

import type { PoolTextMap } from '../../../pools/schema.js';

export const ptBr: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': 'um cartógrafo perfeccionista',
  'who.gis-surveyor': 'um topógrafo vermelho feito camarão',
  'who.gis-spatial-analyst': 'um analista geoespacial que sonha em mapas de calor',
  'who.gis-cadastral-engineer': 'um engenheiro cadastral muito pedante',
  'who.gis-geodesist': 'um geodesista que sabe que a Terra é uma batata',

  // ── 1 · withWhom — no "com", the template supplies it ────────────────────
  'with.gis-specialist': 'um especialista em geoprocessamento que deixou 47 camadas ligadas',
  'with.gis-registered-official': 'um agrimensor credenciado que bate carimbos muito oficiais',
  'with.gis-survey-technician': 'um técnico que segurava a mira desde as sete da manhã',
  'with.gis-imagery-expert': 'um especialista em imagens de satélite que deu zoom demais',
  'with.gis-kangaroo': 'um canguru que vivia surrupiando as estacas',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.gis-blue-mountains': 'à beira de um penhasco nas Montanhas Azuis',
  'where.gis-map-archive': 'num porão empoeirado cheio de mapas antigos de papel',
  'where.gis-outback': 'no sertão australiano a 400 km do marco geodésico mais próximo',
  'where.gis-harbour-ferry': 'num ferry que atravessava a baía de Sydney',
  'where.gis-paddock': 'no pasto todo enlameado de um fazendeiro',

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.gis-datum-change': 'no dia em que o datum mudou de GDA94 para GDA2020',
  'when.gis-heatwave': 'numa tarde de janeiro de 45 graus à sombra',
  'when.gis-satellite-pass': 'enquanto o satélite passava bem em cima deles',
  'when.gis-lodgement-deadline': 'uma hora antes do prazo para protocolar a planta',
  'when.gis-lost-signal': 'no instante em que o GPS perdeu o sinal',

  // ── 4 · did — pretérito perfeito, 3rd person singular ────────────────────
  'did.gis-measuring': 'mediu onze vezes a mesma divisa',
  'did.gis-digitising': 'vetorizou à mão todos os eucaliptos do estado',
  'did.gis-drone': 'espatifou um drone na única árvore num raio de quilômetros',
  'did.gis-projection': 'discutiu sobre projeções cartográficas até o pôr do sol',
  'did.gis-hammering-peg': 'cravou uma estaca a marteladas bem no lugar errado',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.gis-centre-of-nsw': 'para achar o verdadeiro centro de Nova Gales do Sul',
  'why.gis-two-millimetres': 'porque um limite estava dois milímetros fora do lugar',
  'why.gis-map-matches-ground': 'para que o mapa finalmente batesse com o terreno',
  'why.gis-sausage-sizzle': 'por uma bebida gelada e um pão com linguiça',
  'why.gis-lumpy-earth': 'a fim de provar que a Terra é cheia de calombos',

  // ── 6 · ending — noun phrase after "terminou com" ────────────────────────
  'end.gis-long-map': 'um mapa de quarenta metros de comprimento saído do plotter',
  'end.gis-house-on-boundary': 'a descoberta de que a casa deles ficava no terreno do vizinho',
  'end.gis-trig-monument': 'uma medalha por tempo de serviço para o velho marco geodésico',
  'end.gis-barbecue-photos': 'um drone voltando cheio de fotos do churrasco de alguém',
  'end.gis-ocean-gps': 'um GPS jurando que eles estavam no meio do Pacífico',
};
