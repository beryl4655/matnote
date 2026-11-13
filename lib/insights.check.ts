// 실행: node lib/insights.check.ts (Node 22.18+ 타입 제거 실행). 실패 시 예외로 종료한다.
import assert from "node:assert/strict";
import type { SparringEvent, TrainingSession } from "./db";
import { formatMinutes, shiftDays, summarize, topPracticed, topTechniques, trainingWeekStreak, weekStart } from "./insights.ts";

// 2026-11-12는 목요일 → 그 주 월요일은 11-09. 월초·연말 경계도 확인.
assert.equal(weekStart("2026-11-12"), "2026-11-09");
assert.equal(weekStart("2026-11-09"), "2026-11-09");
assert.equal(weekStart("2026-11-15"), "2026-11-09");
assert.equal(weekStart("2027-01-01"), "2026-12-28");
assert.equal(shiftDays("2026-03-01", -1), "2026-02-28");

// 이번 주 수련 없음 + 지난주·지지난주 수련 → 2주 연속 (이번 주는 아직 진행 중이므로 끊지 않음)
assert.equal(trainingWeekStreak(["2026-11-03", "2026-10-28"], "2026-11-12"), 2);
// 이번 주 포함 3주 연속, 중간에 빈 주가 있으면 거기서 끊김
assert.equal(trainingWeekStreak(["2026-11-10", "2026-11-04", "2026-10-26", "2026-10-12"], "2026-11-12"), 3);
// 2주 이상 비면 0
assert.equal(trainingWeekStreak(["2026-10-20"], "2026-11-12"), 0);
assert.equal(trainingWeekStreak([], "2026-11-12"), 0);

const sessions: TrainingSession[] = [
  { date: "2026-11-10", type: "class", durationMin: 60, techniqueIds: [] },
  { date: "2026-11-02", type: "drill", durationMin: 30, techniqueIds: [] },
];
assert.deepEqual(summarize(sessions, "2026-11-09"), { count: 1, minutes: 60 });
assert.deepEqual(summarize(sessions, "2026-11-01"), { count: 2, minutes: 90 });

const event = (techniqueId: number, result: SparringEvent["result"]): SparringEvent =>
  ({ sessionId: 1, date: "2026-11-10", roundNo: 1, partnerBelt: "blue", result, techniqueId });
const events = [event(1, "tapped"), event(2, "tapped"), event(2, "tapped"), event(3, "got_tapped")];
assert.deepEqual(topTechniques(events, "tapped"), [{ techniqueId: 2, count: 2 }, { techniqueId: 1, count: 1 }]);
assert.deepEqual(topTechniques(events, "got_tapped"), [{ techniqueId: 3, count: 1 }]);
assert.equal(topTechniques(events, "tapped", 1).length, 1);

const practiced: TrainingSession[] = [
  { date: "2026-11-10", type: "class", durationMin: 60, techniqueIds: [5, 7] },
  { date: "2026-11-11", type: "drill", durationMin: 30, techniqueIds: [7] },
];
assert.deepEqual(topPracticed(practiced), [{ techniqueId: 7, count: 2 }, { techniqueId: 5, count: 1 }]);
assert.deepEqual(topPracticed([]), []);

assert.equal(formatMinutes(45), "45분");
assert.equal(formatMinutes(120), "2시간");
assert.equal(formatMinutes(135), "2시간 15분");

console.log("insights: all checks passed");
