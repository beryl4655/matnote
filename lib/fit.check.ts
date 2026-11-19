// 실행: node lib/fit.check.ts
import assert from "node:assert/strict";
import { techniqueFit } from "./fit.ts";

const s = (ids: number[], extra: { sat?: number; good?: number[]; hard?: number[] } = {}) => ({ techniqueIds: ids, satisfaction: extra.sat, goodTechniqueIds: extra.good, hardTechniqueIds: extra.hard });
const sessions = [
  s([1, 2], { sat: 5, good: [1], hard: [2] }),
  s([1, 2], { sat: 4, good: [1], hard: [2] }),
  s([1, 2, 3], { sat: 3, good: [1] }),
  s([3]), // 3번 기술은 2번뿐 → 제외
];
const events = [{ techniqueId: 1, result: "tapped" as const }, { techniqueId: 2, result: "got_tapped" as const }, { techniqueId: 9, result: "tapped" as const }];
const fit = techniqueFit(sessions, events);
assert.equal(fit.hasEnough, true);
assert.deepEqual(fit.good.map((r) => r.techniqueId), [1]);
assert.equal(fit.good[0].good, 3);
assert.equal(fit.good[0].won, 1);
assert.equal(fit.good[0].avgSatisfaction, 4);
assert.deepEqual(fit.hard.map((r) => r.techniqueId), [2]);
assert.equal(fit.hard[0].lost, 1);
// 기록이 적으면 아무것도 보이지 않는다
assert.deepEqual(techniqueFit([s([1], { good: [1] })], []), { good: [], hard: [], hasEnough: false, anyMarked: false });
// 만족도를 남기지 않은 날은 평균에서 빠진다
assert.equal(techniqueFit([s([5]), s([5]), s([5], { sat: 2, good: [5] })], []).good[0].avgSatisfaction, 2);
// 지워진 기술(지금 없는 번호)은 빼기
assert.deepEqual(techniqueFit(sessions, events, new Set([2, 3])).good, []);
assert.deepEqual(techniqueFit(sessions, events, new Set([2, 3])).hard.map((r) => r.techniqueId), [2]);
// 잘 됨과 어려웠음이 같으면 어느 목록에도 넣지 않는다
const tie = techniqueFit([s([7], { good: [7] }), s([7], { hard: [7] }), s([7])], []);
assert.deepEqual([tie.good.length, tie.hard.length, tie.hasEnough, tie.anyMarked], [0, 0, true, true]);
// 다시 볼 기술: 어려웠음 비율 높은 순, 최대 3개
const many = [10, 11, 12, 13].flatMap((id, i) => [0, 1, 2, 3].map((k) => s([id], { hard: k <= i ? [id] : [] }))); // 어려웠음 1/4~4/4
assert.deepEqual(techniqueFit(many, []).hard.map((r) => r.techniqueId), [13, 12, 11]);
console.log("fit: OK");
