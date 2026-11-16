// 실행: node lib/insights.check.ts (Node 22.18+ 타입 제거 실행). 실패 시 예외로 종료한다.
import assert from "node:assert/strict";
import type { SparringEvent, TrainingSession } from "./db";
import { elapsedLabel, formatMinutes, isRecapDay, lastWeekSummary, goalWeekStreak, techniquesToReview, monthlyCounts, resultsByBelt, typeBreakdown, untilNextBeltLabel, shiftDays, summarize, topPracticed, topTechniques, trainingWeekStreak, weekStart } from "./insights.ts";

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

assert.equal(elapsedLabel("2026-11-01", "2026-11-13"), "12일");
assert.equal(elapsedLabel("2026-10-14", "2026-11-13"), "30일"); // 아직 한 달이 안 됨
assert.equal(elapsedLabel("2026-10-13", "2026-11-13"), "1개월");
assert.equal(elapsedLabel("2025-11-13", "2026-11-13"), "1년");
assert.equal(elapsedLabel("2024-08-20", "2026-11-13"), "2년 2개월");
assert.equal(elapsedLabel("2026-11-20", "2026-11-13"), "0일"); // 미래 날짜는 0으로

// 월별 횟수: 연도가 바뀌는 구간과 범위 밖 기록 무시
assert.deepEqual(monthlyCounts(["2026-01-05", "2026-01-20", "2025-12-31", "2025-07-01"], "2026-02-10", 3), [
  { month: "2025-12", count: 1 }, { month: "2026-01", count: 2 }, { month: "2026-02", count: 0 },
]);
assert.equal(monthlyCounts([], "2026-11-13").length, 6);

// 상대 벨트별: 기록 있는 벨트만, 벨트 순서대로
const beltEvents = [event(1, "tapped"), { ...event(2, "got_tapped"), partnerBelt: "purple" as const }, event(3, "got_tapped"), { ...event(4, "tapped"), partnerBelt: "white" as const }];
assert.deepEqual(resultsByBelt(beltEvents), [
  { belt: "white", won: 1, lost: 0 }, { belt: "blue", won: 1, lost: 1 }, { belt: "purple", won: 0, lost: 1 },
]);
assert.deepEqual(resultsByBelt([]), []);

// 다음 띠 최소 기간까지
assert.equal(untilNextBeltLabel("2026-07-10", "2026-11-13", 24), "최소 기간까지 약 1년 8개월 남음");
assert.equal(untilNextBeltLabel("2026-10-14", "2026-11-13", 18), "최소 기간까지 약 1년 6개월 남음"); // 아직 한 달 미만
assert.equal(untilNextBeltLabel("2024-01-01", "2026-11-13", 24), "최소 기간을 채웠어요");

// 수련 유형별
assert.deepEqual(typeBreakdown([...sessions, { date: "2026-11-11", type: "class", durationMin: 90, techniqueIds: [] }]), [
  { type: "class", count: 2, minutes: 150 }, { type: "drill", count: 1, minutes: 30 },
]);

// 말일 보정: 1/31 승급 → 2/28(말일)은 1개월, 2/27은 아직 0개월
assert.equal(elapsedLabel("2027-01-31", "2027-02-28"), "1개월");
assert.equal(elapsedLabel("2027-01-31", "2027-02-27"), "27일");
assert.equal(elapsedLabel("2026-08-31", "2026-09-30"), "1개월");

// 목표 연속 주: 오늘 2026-11-12(목), 목표 2회
const goalDates = ["2026-11-10", "2026-11-11", "2026-11-03", "2026-11-05", "2026-10-27", "2026-10-21", "2026-10-22"];
assert.equal(goalWeekStreak(goalDates, "2026-11-12", 2), 2); // 이번 주·지난주 달성, 10-26 주는 1회라 끊김 (10-19 주 2회는 세지 않음)
assert.equal(goalWeekStreak(["2026-11-10", "2026-11-03", "2026-11-04"], "2026-11-12", 2), 1); // 이번 주 미달 → 지난주부터
assert.equal(goalWeekStreak([], "2026-11-12", 3), 0);

// 다시 연습할 기술: 안 해 본 것 → 오래된 순, 최근(14일 미만)은 제외
const last = new Map([["암바", "2026-11-10"], ["기무라", "2026-10-01"], ["오모플라타", "2026-10-25"]]);
assert.deepEqual(techniquesToReview(["암바", "기무라", "트라이앵글 초크", "오모플라타"], last, "2026-11-12", 3), [
  { name: "트라이앵글 초크", daysAgo: null }, { name: "기무라", daysAgo: 42 }, { name: "오모플라타", daysAgo: 18 },
]);
assert.deepEqual(techniquesToReview([], last, "2026-11-12", 3), []);

// 지난주 요약: 2026-11-16(월) 기준 지난주 = 11-09~11-15
const recapSessions: TrainingSession[] = [
  { date: "2026-11-09", type: "class", durationMin: 60, techniqueIds: [3] },
  { date: "2026-11-15", type: "drill", durationMin: 30, techniqueIds: [3, 4] },
  { date: "2026-11-16", type: "class", durationMin: 90, techniqueIds: [9] }, // 이번 주 → 제외
  { date: "2026-11-08", type: "class", durationMin: 90, techniqueIds: [9] }, // 지지난주 → 제외
];
assert.deepEqual(lastWeekSummary(recapSessions, "2026-11-16"), { from: "2026-11-09", count: 2, minutes: 90, techniqueIds: [3, 4] });
assert.deepEqual(lastWeekSummary([], "2026-11-16"), { from: "2026-11-09", count: 0, minutes: 0, techniqueIds: [] });
assert.equal(isRecapDay("2026-11-16"), true); // 월
assert.equal(isRecapDay("2026-11-17"), true); // 화
assert.equal(isRecapDay("2026-11-18"), false); // 수

assert.equal(formatMinutes(45), "45분");
assert.equal(formatMinutes(120), "2시간");
assert.equal(formatMinutes(135), "2시간 15분");

console.log("insights: all checks passed");

// 쉬는 주: 11-02 주에 쉬었으면(부상) 그 주를 건너뛰고 연속이 이어진다. 세지는 않는다.
const restDates = ["2026-10-20", "2026-10-27", "2026-11-10", "2026-11-12"];
assert.equal(trainingWeekStreak(restDates, "2026-11-12"), 1, "쉬는 주 표시 없으면 끊김");
assert.equal(trainingWeekStreak(restDates, "2026-11-12", ["2026-11-02"]), 3, "쉬는 주는 건너뛰고 이어짐");
assert.equal(trainingWeekStreak([], "2026-11-12", ["2026-11-09"]), 0, "쉬기만 한 주는 0");
assert.equal(goalWeekStreak(["2026-10-27", "2026-10-28", "2026-11-10", "2026-11-11"], "2026-11-12", 2, ["2026-11-02"]), 2);
console.log("insights: rest weeks OK");

// 쉬는 주가 아주 많아도(520주) 계산이 끝나고, 쉬기만 한 기간은 세지 않는다
const manyRest = Array.from({ length: 520 }, (_, i) => shiftDays("2026-11-09", -7 * i));
assert.equal(trainingWeekStreak(["2016-01-04"], "2026-11-12", manyRest), 0);
assert.equal(trainingWeekStreak(["2026-11-10"], "2026-11-12", manyRest), 1);
console.log("insights: many rest weeks OK");
