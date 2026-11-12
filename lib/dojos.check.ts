import assert from "node:assert/strict";
import { DOJOS, distanceKm, filterDojos, formatDistance, regionsOf, sortDojos } from "./dojos.ts";

const SEOUL_STATION = { lat: 37.5547, lng: 126.9707 };
const BUSAN_STATION = { lat: 35.1151, lng: 129.0414 };

// 서울역-부산역 직선거리는 약 325km
const seoulBusan = distanceKm(SEOUL_STATION, BUSAN_STATION);
assert.ok(seoulBusan > 315 && seoulBusan < 335, `서울-부산 거리 ${seoulBusan}`);
assert.equal(distanceKm(SEOUL_STATION, SEOUL_STATION), 0);

assert.equal(new Set(DOJOS.map((d) => d.id)).size, DOJOS.length, "도장 id 중복");

const none = { query: "", region: "", tags: [] };
assert.equal(filterDojos(DOJOS, none).length, DOJOS.length);
assert.ok(filterDojos(DOJOS, { ...none, region: "서울" }).every((d) => d.region === "서울"));
assert.ok(filterDojos(DOJOS, { ...none, tags: ["오픈매트", "노기"] }).every((d) => d.tags.includes("오픈매트") && d.tags.includes("노기")));
assert.deepEqual(filterDojos(DOJOS, { ...none, query: "해운대" }).map((d) => d.id), ["sample-07"]);
assert.equal(filterDojos(DOJOS, { ...none, query: "없는도장" }).length, 0);

assert.equal(sortDojos(DOJOS, SEOUL_STATION)[0].region, "서울");
assert.equal(sortDojos(DOJOS, BUSAN_STATION)[0].id, "sample-07");
assert.equal(sortDojos(DOJOS, null)[0].region, regionsOf(DOJOS)[0]);

assert.equal(formatDistance(0.35), "350m");
assert.equal(formatDistance(12.345), "12.3km");

console.log("dojos.check OK");
