// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Japanese display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-ja-review — machine-translated stub awaiting native Japanese review per CONTRIBUTING.md.
//
// Authored against the base Japanese template and its per-slot rules, which
// pools/text/ja.ts sets out: "{3}{2}で{0}は{1}と{4}{5}。最終的に、{6}で終わった。"
// — slot 3 joined straight onto slot 2, slot 2 a bare place (the template
// adds で), slot 4 a て-form, slot 5 ending the sentence, slot 6 a noun phrase.
// Numbers are written in kanji, as the base pools write them. Slot 4 opens
// with an adverbial (十一回も, 手作業で, 日没まで …), never a bare noun: after
// the template's と a noun reads as "{1} and …", and 同じ as "the same as {1}".
//
// Adapted, not translated (B-36), in a Japanese surveyor's words: 測量士, 標尺
// (the levelling staff), 測量杭, 三角点 (trig), 測地系 (datum; Japan made its own
// switch, to JGD2000 and JGD2011), デジタイズ, プロッター, 現地 (the ground, as
// in 図面と現地). The registered surveyor with the stamp is a 土地家屋調査士
// with a 職印: the licensed professional who surveys and signs boundary plans
// for registration in Japan; it also keeps that head noun apart from the
// lead's 測量士. 重箱の隅をつつく is "pedantic"; 永年勤続 is the long-service
// award. Australian places: ブルーマウンテンズ, アウトバック, シドニー湾,
// ニューサウスウェールズ州; ユーカリ for gum trees; the sausage sizzle a
// ソーセージBBQ.
// For the reviewer: 土地家屋調査士 for the registered surveyor, and ソーセージBBQ.

import type { PoolTextMap } from '../../../pools/schema.js';

export const ja: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.gis-cartographer': '完璧主義の地図職人',
  'who.gis-surveyor': '日焼けで真っ赤な測量士',
  'who.gis-spatial-analyst': '夢までヒートマップで見る空間アナリスト',
  'who.gis-cadastral-engineer': '重箱の隅をつつく地籍技術者',
  'who.gis-geodesist': '地球が実はジャガイモだと知る測地学者',

  // ── 1 · withWhom — the template adds と ─────────────────────────────────
  'with.gis-specialist': 'レイヤーを四十七枚もオンにしたGIS担当',
  'with.gis-registered-official': 'やたら立派な職印を持つ土地家屋調査士',
  'with.gis-survey-technician': '朝七時から標尺を持ちっぱなしの測量補助員',
  'with.gis-imagery-expert': '衛星画像をズームしすぎた専門家',
  'with.gis-kangaroo': '測量杭をくすねてばかりいるカンガルー',

  // ── 2 · where — bare place, the template adds で ────────────────────────
  'where.gis-blue-mountains': 'ブルーマウンテンズの崖っぷち',
  'where.gis-map-archive': '古い紙の地図だらけのほこりっぽい地下室',
  'where.gis-outback': '最寄りの三角点まで四百キロのアウトバック',
  'where.gis-harbour-ferry': 'シドニー湾を渡るフェリーの上',
  'where.gis-paddock': '農家のひどくぬかるんだ牧草地',

  // ── 3 · when — joined straight onto slot 2 ──────────────────────────────
  'when.gis-datum-change': '測地系がGDA94からGDA2020に変わった日に',
  'when.gis-heatwave': '気温四十五度の一月の午後に',
  'when.gis-satellite-pass': '衛星が真上を通過している間に',
  'when.gis-lodgement-deadline': '測量図の提出期限の一時間前に',
  'when.gis-lost-signal': 'GPSの電波が途切れた瞬間に',

  // ── 4 · did — て-form ────────────────────────────────────────────────────
  'did.gis-measuring': '十一回も同じ境界線を測って',
  'did.gis-digitising': '手作業で州じゅうのユーカリを一本残らずデジタイズして',
  'did.gis-drone': '見渡す限り一本だけの木にドローンを突っ込ませて',
  'did.gis-projection': '日没まで地図投影法で揉めて',
  'did.gis-hammering-peg': '寸分違わず間違った場所に杭を打ち込んで',

  // ── 5 · why — ends the sentence ─────────────────────────────────────────
  'why.gis-centre-of-nsw': 'ニューサウスウェールズ州の本当の中心を探そうとした',
  'why.gis-two-millimetres': '境界が二ミリずれていたからだ',
  'why.gis-map-matches-ground': 'ついに地図と現地を一致させようとした',
  'why.gis-sausage-sizzle': '冷えたドリンクとソーセージBBQのためだった',
  'why.gis-lumpy-earth': '地球のでこぼこを証明しようとした',

  // ── 6 · ending — noun phrase before «で終わった» ────────────────────────
  'end.gis-long-map': 'プロッターが刷り出した長さ四十メートルの地図',
  'end.gis-house-on-boundary': '実は隣の土地に建っていた自分たちの家',
  'end.gis-trig-monument': '永年勤続のメダルをもらった古い三角点',
  'end.gis-barbecue-photos': '誰かのバーベキューの写真を持ち帰ったドローン',
  'end.gis-ocean-gps': '太平洋のど真ん中だと言い張るGPS',
};
