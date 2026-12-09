// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Cantonese display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-yue-review — machine-translated stub awaiting native Cantonese review per CONTRIBUTING.md.
//
// Authored against the base Cantonese template and its per-slot rules, which
// pools/text/yue.ts sets out: "{3}，{0}{1}喺{2}{4}，{5}。最後，{6}。" — slot 1
// opening with 同, slot 2 a bare place closed by its own locative (入面/度/
// 上面; the template adds 喺), slot 4 a completed verb (咗/晒), slot 5 opening
// with 為咗/因為, slot 6 a full clause; no text ends in punctuation. Numbers
// are written in characters, as the base pools write them.
//
// Adapted, not translated (B-36), in Hong Kong usage: 測量員 for the sunburnt
// surveyor and 註冊測量師 for the registered one with the stamp (大印), 塔尺 (the
// levelling staff), 測量樁 (pegs), 三角點 (trig), 大地基準 (datum), 航拍機
// (drone), 數碼化 (digitising), plotter, and 入紙 (handing in the paperwork)
// with 圖則 for lodging the plan; zoom過龍 is "zoomed in too far". Australian
// places in Hong Kong forms: 藍山, 悉尼港, 新南威爾斯州 (not Mainland 新南威尔士),
// 澳洲內陸; 桉樹 for gum trees; the sausage sizzle a 澳式燒腸包, the cold drink a
// 凍飲. 完美主義到冇朋友 plays on the "…到冇朋友" meme; 方圓十里 is "for miles".
// For the reviewer: whether 塔尺 or 水準尺 is what a Hong Kong crew says.

import type { PoolTextMap } from '../../../pools/schema.js';

export const yue: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': '一個完美主義到冇朋友嘅製圖師',
  'who.gis-surveyor': '一個曬到紅卜卜嘅測量員',
  'who.gis-spatial-analyst': '一個發夢都見到熱力圖嘅空間分析師',
  'who.gis-cadastral-engineer': '一個吹毛求疵嘅地籍工程師',
  'who.gis-geodesist': '一個知道地球係個薯仔嘅大地測量學家',

  // ── 1 · withWhom — opens with 同 ─────────────────────────────────────────
  'with.gis-specialist': '同一個開住四十七個圖層嘅GIS專員',
  'with.gis-registered-official': '同一個揸住個超官方大印嘅註冊測量師',
  'with.gis-survey-technician': '同一個由朝早七點揸住支塔尺揸到而家嘅技術員',
  'with.gis-imagery-expert': '同一個zoom過龍嘅衛星影像專家',
  'with.gis-kangaroo': '同一隻成日偷測量樁嘅袋鼠',

  // ── 2 · where — bare place, the template adds 喺 ────────────────────────
  'where.gis-blue-mountains': '藍山一個懸崖邊度',
  'where.gis-map-archive': '一個堆滿舊紙地圖、鋪滿塵嘅地庫入面',
  'where.gis-outback': '離最近個三角點都有四百公里嘅澳洲內陸度',
  'where.gis-harbour-ferry': '一隻橫渡悉尼港嘅渡輪上面',
  'where.gis-paddock': '某個農夫成地爛泥嘅牧場入面',

  // ── 3 · when ─────────────────────────────────────────────────────────────
  'when.gis-datum-change': '大地基準由GDA94轉做GDA2020嗰日',
  'when.gis-heatwave': '一月一個四十五度嘅下晝',
  'when.gis-satellite-pass': '衛星啱啱喺頭頂飛過嗰陣',
  'when.gis-lodgement-deadline': '份測量圖則截止入紙前一個鐘',
  'when.gis-lost-signal': 'GPS突然冇晒訊號嗰一刻',

  // ── 4 · did — completed (咗/晒) ──────────────────────────────────────────
  'did.gis-measuring': '將同一條界線量咗十一次',
  'did.gis-digitising': '人手將全州每一棵桉樹數碼化晒',
  'did.gis-drone': '飛咗架航拍機去撞方圓十里唯一嗰棵樹',
  'did.gis-projection': '就住地圖投影拗到日落，拗到把聲都沙晒',
  'did.gis-hammering-peg': '將支測量樁分毫不差咁釘咗落錯晒嘅位',

  // ── 5 · why — opens with 為咗/因為 ──────────────────────────────────────
  'why.gis-centre-of-nsw': '為咗搵出新南威爾斯州真正嘅中心點',
  'why.gis-two-millimetres': '因為有條界線差咗兩毫米',
  'why.gis-map-matches-ground': '為咗令張地圖終於同實地對得上',
  'why.gis-sausage-sizzle': '為咗一杯凍飲同一個澳式燒腸包',
  'why.gis-lumpy-earth': '為咗證明地球其實凹凹凸凸',

  // ── 6 · ending — full clause ─────────────────────────────────────────────
  'end.gis-long-map': '部plotter印咗張四十米長嘅地圖出嚟',
  'end.gis-house-on-boundary': '佢哋發現自己間屋原來起咗喺鄰居塊地上面',
  'end.gis-trig-monument': '嗰個舊三角點攞咗個長期服務獎章',
  'end.gis-barbecue-photos': '航拍機帶咗一大堆人哋燒烤嘅相返嚟',
  'end.gis-ocean-gps': 'GPS死都話佢哋喺太平洋正中間',
};
