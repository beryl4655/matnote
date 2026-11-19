// 실행: node lib/learned.check.ts
import assert from "node:assert/strict";
import { learnedTechniques } from "./learned.ts";

const techniques = [{ id: 1, nameKo: "암바", position: "가드" }, { id: 2, nameKo: "니 슬라이스 패스", position: "패스" }, { id: 3, nameKo: "트라이앵글 초크", position: "가드" }, { id: 4, nameKo: "내 기술", position: "기타" }];
const sessions = [
  { date: "2026-09-01", techniqueIds: [2] },
  { date: "2026-11-10", techniqueIds: [1, 3], goodTechniqueIds: [1], hardTechniqueIds: [3] },
  { date: "2026-11-15", techniqueIds: [1, 4, 99] }, // 99 = 지워진 기술
];
const r = learnedTechniques(sessions, techniques, "2026-11-18");
assert.equal(r.total, 4);
assert.equal(r.stale, 1); // 패스는 9월 이후 안 함
assert.deepEqual(r.groups.map((g) => g.position), ["가드", "패스", "기타"]); // 정해진 자세 순서, 직접 만든 자세는 뒤
assert.deepEqual(r.groups[0].items.map((i) => [i.name, i.count, i.lastDate, i.good, i.hard]), [["암바", 2, "2026-11-15", 1, 0], ["트라이앵글 초크", 1, "2026-11-10", 0, 1]]);
assert.equal(r.groups[1].items[0].stale, true);
assert.deepEqual(learnedTechniques([], techniques, "2026-11-18"), { groups: [], total: 0, stale: 0 });
console.log("learned: OK");
