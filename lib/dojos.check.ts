import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DOJO_TAGS, type Dojo, areasOf, distanceKm, filterDojos, formatDistance, sortDojos } from "./dojos.ts";

const SEOUL_STATION = { lat: 37.5547, lng: 126.9707 };
const BUSAN_STATION = { lat: 35.1151, lng: 129.0414 };

// 서울역-부산역 직선거리는 약 325km
const seoulBusan = distanceKm(SEOUL_STATION, BUSAN_STATION);
assert.ok(seoulBusan > 315 && seoulBusan < 335, `서울-부산 거리 ${seoulBusan}`);

const base = { region: "서울", tags: [], verifiedAt: "2026-11-12" };
const FIXTURE: Dojo[] = [
  { ...base, id: "a", name: "가 도장", district: "마포구", lat: 37.556, lng: 126.922, tags: ["노기", "주차"] },
  { ...base, id: "b", name: "나 도장", district: "강남구", lat: 37.498, lng: 127.028, affiliation: "테스트 계열" },
  { ...base, id: "c", name: "다 도장", district: "마포구" },
  { ...base, id: "d", name: "라 도장", region: "부산", district: "해운대구", lat: 35.163, lng: 129.164, tags: ["노기"] },
];
const none = { query: "", area: "", tags: [] };
const ids = (ds: Dojo[]) => ds.map((d) => d.id);

assert.equal(filterDojos(FIXTURE, none).length, 4);
assert.deepEqual(ids(filterDojos(FIXTURE, { ...none, area: "서울" })), ["a", "b", "c"]);
assert.deepEqual(ids(filterDojos(FIXTURE, { ...none, area: "서울 마포구" })), ["a", "c"]);
assert.deepEqual(ids(filterDojos(FIXTURE, { ...none, tags: ["노기", "주차"] })), ["a"]);
assert.deepEqual(ids(filterDojos(FIXTURE, { ...none, query: "테스트" })), ["b"]);

// 좌표 없는 도장은 가까운 순에서 맨 뒤
assert.deepEqual(ids(sortDojos(FIXTURE, BUSAN_STATION)), ["d", "b", "a", "c"]);
// 위치 없으면 지역(부산<서울)·구(강남<마포)·이름 순
assert.deepEqual(ids(sortDojos(FIXTURE, null)), ["d", "b", "a", "c"]);
assert.deepEqual(ids(sortDojos(FIXTURE, SEOUL_STATION)), ["a", "b", "d", "c"]);
assert.deepEqual(areasOf(FIXTURE), [{ region: "부산", districts: ["해운대구"] }, { region: "서울", districts: ["강남구", "마포구"] }]);

assert.equal(formatDistance(0.35), "350m");
assert.equal(formatDistance(12.345), "12.3km");

// 실제 데이터 점검: id 중복, 허용되지 않은 태그, 휴대폰 번호(개인정보), 좌표 범위
const DATA: Dojo[] = JSON.parse(readFileSync(new URL("../data/dojos.json", import.meta.url), "utf8"));
assert.equal(new Set(DATA.map((d) => d.id)).size, DATA.length, "도장 id 중복");
DATA.forEach((d) => {
  d.tags.forEach((t) => assert.ok(DOJO_TAGS.includes(t), `${d.name}: 모르는 태그 ${t}`));
  assert.ok(!/^01[016789]/.test(d.phone ?? ""), `${d.name}: 휴대폰 번호는 넣지 않는다`);
  if (d.website) assert.ok(/^https?:\/\//.test(d.website), `${d.name}: 홈페이지 주소 형식`);
  if (d.instagram) assert.ok(/^[\w.]+$/.test(d.instagram), `${d.name}: 인스타 계정 형식`);
  if (d.lat !== undefined) assert.ok(d.lat > 33 && d.lat < 39 && d.lng! > 124 && d.lng! < 132, `${d.name}: 좌표가 한국 밖`);
});

console.log(`dojos.check OK (데이터 ${DATA.length}곳)`);

// 도장 초성 검색: "ㄱㄹㅇㅅ" → 그레이시
assert.ok(filterDojos([{ ...base, id: "x", name: "그레이시 주짓수 강남", district: "강남구" }], { query: "ㄱㄹㅇㅅ", area: "", tags: [] }).length === 1);
assert.ok(filterDojos([{ ...base, id: "x", name: "그레이시 주짓수 강남", district: "강남구" }], { query: "ㅂㅅ", area: "", tags: [] }).length === 0);
console.log("dojos: choseong OK");
