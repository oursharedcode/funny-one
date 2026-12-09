// SPDX-License-Identifier: AGPL-3.0-only

// «Funny Spatial Stories» — Korean display texts (B-36), machine-drafted for
// Step 145 from the owner's English (en.ts).
// needs-ko-review — machine-translated stub awaiting native Korean review per CONTRIBUTING.md.
//
// Authored against the base Korean template and its per-slot rules, which
// pools/text/ko.ts sets out: "{3} {2}에서 {0}이(가) {1}와(과) {4} {5}. 결국,
// {6}(으)로 끝났다." — slots 0, 1 and 2 bare nouns (the template adds the
// particles), slot 4 a connective «-고» form, slot 5 the closing predicate
// («-려고 했다», «-기 때문이다»), slot 6 a noun phrase. Numbers are written in
// Hangul, as the base pools write them. Slot 4 opens with an adverbial (열한
// 번이나, 손으로, 정확히 …), never a bare noun: after the template's 와(과) a
// noun reads as "{1} and …", and «같은» as "the same as {1}".
//
// Adapted, not translated (B-36), in a Korean surveyor's words: 측량사, 표척
// (the levelling staff), 측량 말뚝, 삼각점 (trig), 측지계 (datum), 지적측량
// (cadastral; spelt out, since 지적 alone also reads as "intellectual"),
// 디지타이징, 플로터, and a 직인 (official seal) for the 공인 측량사. Places as
// Korean writes them: 블루마운틴, 시드니 항, 뉴사우스웨일스주; the outback is
// 호주 오지, since 아웃백 alone reads as a restaurant chain; 유칼립투스 for gum
// trees; the sausage sizzle is 빵에 끼운 소시지 구이. 끝판왕 ("final boss") is
// the perfectionist; 허허벌판 (a bare open plain) is "for miles".
// For the reviewer: «무려 이 밀리미터나» (a whopping two millimetres, said
// deadpan) — the 나 is there so that 이 reads as "two", not "this"; 일월 for
// January rather than 1월.

import type { PoolTextMap } from '../../../pools/schema.js';

export const ko: PoolTextMap = {
  // ── 0 · who — bare noun ──────────────────────────────────────────────────
  'who.gis-cartographer': '완벽주의 끝판왕 지도 제작자',
  'who.gis-surveyor': '햇볕에 새빨갛게 탄 측량사',
  'who.gis-spatial-analyst': '꿈도 히트맵으로 꾸는 공간 분석가',
  'who.gis-cadastral-engineer': '깐깐하기 그지없는 지적측량 기술자',
  'who.gis-geodesist': '지구가 사실 감자라는 걸 아는 측지학자',

  // ── 1 · withWhom — bare noun ─────────────────────────────────────────────
  'with.gis-specialist': '레이어 마흔일곱 개를 켜 놓은 GIS 전문가',
  'with.gis-registered-official': '아주 공식적인 직인을 든 공인 측량사',
  'with.gis-survey-technician': '아침 일곱 시부터 표척을 붙들고 있는 측량 보조원',
  'with.gis-imagery-expert': '줌을 너무 당겨 버린 위성 영상 전문가',
  'with.gis-kangaroo': '측량 말뚝을 자꾸 훔쳐 가는 캥거루',

  // ── 2 · where — bare noun, the template adds 에서 ─────────────────────────
  'where.gis-blue-mountains': '블루마운틴의 아찔한 절벽 끝',
  'where.gis-map-archive': '낡은 종이 지도가 가득한 먼지투성이 지하실',
  'where.gis-outback': '가장 가까운 삼각점에서 사백 킬로미터 떨어진 호주 오지',
  'where.gis-harbour-ferry': '시드니 항을 건너는 페리 위',
  'where.gis-paddock': '어느 농부네 질척질척한 목초지',

  // ── 3 · when ─────────────────────────────────────────────────────────────
  'when.gis-datum-change': '측지계가 GDA94에서 GDA2020으로 바뀐 날',
  'when.gis-heatwave': '기온이 사십오 도까지 치솟은 일월의 어느 오후에',
  'when.gis-satellite-pass': '위성이 머리 위를 지나가는 동안',
  'when.gis-lodgement-deadline': '측량도 제출 마감 한 시간 전에',
  'when.gis-lost-signal': 'GPS 신호가 끊긴 바로 그 순간',

  // ── 4 · did — connective «-고» ───────────────────────────────────────────
  'did.gis-measuring': '열한 번이나 같은 경계선을 재고',
  'did.gis-digitising': '손으로 주 전체의 유칼립투스를 한 그루도 빠짐없이 디지타이징하고',
  'did.gis-drone': '허허벌판에 딱 한 그루 서 있는 나무에 드론을 처박고',
  'did.gis-projection': '해 질 녘까지 지도 투영법을 두고 싸우고',
  'did.gis-hammering-peg': '정확히 엉뚱한 자리에 말뚝 하나를 박고',

  // ── 5 · why — closing predicate ──────────────────────────────────────────
  'why.gis-centre-of-nsw': '뉴사우스웨일스주의 진짜 중심을 찾으려고 했다',
  'why.gis-two-millimetres': '경계선이 무려 이 밀리미터나 어긋났기 때문이다',
  'why.gis-map-matches-ground': '드디어 지도와 현장을 일치시키려고 했다',
  'why.gis-sausage-sizzle': '시원한 음료 한 잔과 빵에 끼운 소시지 구이를 노렸다',
  'why.gis-lumpy-earth': '지구 표면이 울퉁불퉁하다는 걸 증명하려고 했다',

  // ── 6 · ending — noun phrase before «(으)로 끝났다» ──────────────────────
  'end.gis-long-map': '플로터가 사십 미터 길이로 뽑아 버린 지도',
  'end.gis-house-on-boundary': '알고 보니 이웃 땅에 지어져 있던 자기들 집',
  'end.gis-trig-monument': '장기근속 메달을 받은 낡은 삼각점',
  'end.gis-barbecue-photos': '남의 바비큐 사진만 잔뜩 찍어 온 드론',
  'end.gis-ocean-gps': '자기들이 태평양 한가운데 있다고 우기는 GPS',
};
