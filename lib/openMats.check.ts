// 실행: node lib/openMats.check.ts
import assert from "node:assert/strict";
import { openMatSummary, upcomingOpenMats } from "./openMats.ts";

// 2026-11-18은 수요일
const dojos = [
  { name: "가", openMat: { days: [6], time: "14:00" } },
  { name: "나", openMat: { days: [3, 6], time: "10:00" } },
  { name: "다" },
  { name: "라", openMat: { days: [4] } },
];
const list = upcomingOpenMats(dojos, "2026-11-18");
assert.deepEqual(list.map((o) => `${o.when} ${o.time ?? "-"} ${o.name}`), ["오늘 10:00 나", "내일 - 라", "토요일 10:00 나", "토요일 14:00 가"]);
assert.equal(list[2].date, "2026-11-21");
assert.deepEqual(upcomingOpenMats([], "2026-11-18"), []);
assert.equal(openMatSummary({ days: [6, 0], time: "14:00" }), "일·토 14:00");
assert.equal(openMatSummary({ days: [2] }), "화");
console.log("openMats: OK");
