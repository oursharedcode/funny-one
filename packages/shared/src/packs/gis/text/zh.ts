// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Simplified Chinese display texts (B-36),
// machine-drafted for Step 145 from the owner's English (en.ts).
// needs-zh-review — machine-translated stub awaiting native Chinese review per CONTRIBUTING.md.
//
// Authored against the base Chinese template and its per-slot rules, which
// pools/text/zh.ts sets out: "{3}，{0}{1}在{2}{4}{5}。最后，{6}。" — slot 1
// opening with 和/跟, slot 2 a bare place with its own locative (the template
// adds 在), slot 4 a verb with 了 running straight into slot 5, slot 5 opening
// with 为了/因为, slot 6 a full clause; no text ends in punctuation. Numbers
// are written in characters, as the base pools write them.
//
// Adapted, not translated (B-36), in the words a Chinese survey office uses:
// 扶尺 (holding the levelling staff), 三角点 (trig), 大地基准 (datum), 注册测绘师
// (the licensed surveyor who signs plans), 遥感 (imagery), 数字化 (digitising),
// 测量木桩 (survey pegs), 绘图仪 (plotter). Australian places as Chinese names
// them: 蓝山, 悉尼港, 新南威尔士州, 澳洲内陆; 桉树 for gum trees; the sausage
// sizzle is 澳式烤香肠. 完美主义晚期 ("late-stage perfectionism") plays on the
// 强迫症晚期 meme; 较真 is "pedantic"; 方圆十里 is "for miles".
// For the reviewer: 测量图提交截止 for the lodgement deadline (no agency named);
// whether 地图制图师 or plain 制图师 reads better.

import type { PoolTextMap } from '../../../pools/schema.js';

export const zh: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': '一个完美主义晚期的地图制图师',
  'who.gis-surveyor': '一个晒得通红的测量员',
  'who.gis-spatial-analyst': '一个做梦都梦见热力图的空间分析师',
  'who.gis-cadastral-engineer': '一个凡事较真的地籍工程师',
  'who.gis-geodesist': '一个深知地球是个土豆的大地测量学家',

  // ── 1 · withWhom — opens with 和/跟 ────────────────────────────────────
  'with.gis-specialist': '和一个开着四十七个图层的GIS工程师',
  'with.gis-registered-official': '和一个拿着超级官方印章的注册测绘师',
  'with.gis-survey-technician': '和一个从早上七点扶尺扶到现在的测量技术员',
  'with.gis-imagery-expert': '和一个把卫星图放大过了头的遥感专家',
  'with.gis-kangaroo': '和一只总爱偷测量木桩的袋鼠',

  // ── 2 · where — bare place, the template adds 在 ────────────────────────
  'where.gis-blue-mountains': '蓝山的一处悬崖边上',
  'where.gis-map-archive': '一间堆满旧纸质地图、落满灰尘的地下室里',
  'where.gis-outback': '离最近的三角点足有四百公里的澳洲内陆荒原上',
  'where.gis-harbour-ferry': '一艘横渡悉尼港的渡轮上',
  'where.gis-paddock': '一个农场主家泥泞不堪的牧场里',

  // ── 3 · when ─────────────────────────────────────────────────────────────
  'when.gis-datum-change': '在大地基准从GDA94换成GDA2020的那一天',
  'when.gis-heatwave': '在一月里一个四十五度高温的下午',
  'when.gis-satellite-pass': '在卫星正好从头顶飞过的时候',
  'when.gis-lodgement-deadline': '在测量图提交截止前一小时',
  'when.gis-lost-signal': '在GPS信号突然丢失的那一刻',

  // ── 4 · did — with 了 ────────────────────────────────────────────────────
  'did.gis-measuring': '把同一条边界量了十一遍',
  'did.gis-digitising': '把全州的每一棵桉树都手工数字化了',
  'did.gis-drone': '让无人机一头撞上了方圆十里唯一的那棵树',
  'did.gis-projection': '就地图投影吵到了太阳下山',
  'did.gis-hammering-peg': '把测量桩分毫不差地钉进了错误的位置',

  // ── 5 · why — opens with 为了/因为 ──────────────────────────────────────
  'why.gis-centre-of-nsw': '为了找到新南威尔士州真正的中心',
  'why.gis-two-millimetres': '因为有一条边界偏了两毫米',
  'why.gis-map-matches-ground': '为了让地图终于能和实地对上',
  'why.gis-sausage-sizzle': '为了一杯冷饮和一份澳式烤香肠',
  'why.gis-lumpy-earth': '为了证明地球其实凹凸不平',

  // ── 6 · ending — full clause ─────────────────────────────────────────────
  'end.gis-long-map': '绘图仪打出了一张四十米长的地图',
  'end.gis-house-on-boundary': '他们发现自家的房子其实建在邻居的地上',
  'end.gis-trig-monument': '那座老三角点获颁了一枚长期服务奖章',
  'end.gis-barbecue-photos': '无人机带回了一堆别人家烧烤的照片',
  'end.gis-ocean-gps': 'GPS坚称他们就在太平洋正中央',
};
