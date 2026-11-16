// 실행: node lib/badges.check.ts. 실패 시 예외로 종료한다.
import assert from "node:assert/strict";
import { BADGES, badgeProgress, bestWeekStreak, newBadges } from "./badges.ts";

assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length); // id 중복 없음

const zero = { sessions: 0, bestWeekStreak: 0, techniques: 0, bestQuizStreak: 0, taps: 0 };
assert.equal(badgeProgress(zero).filter((p) => p.earned).length, 0);

const some = { ...zero, sessions: 12, bestWeekStreak: 4, techniques: 9, taps: 1 };
const progress = badgeProgress(some);
const earned = progress.filter((p) => p.earned).map((p) => p.badge.id);
assert.deepEqual(earned, ["first-session", "sessions-10", "weeks-4", "first-tap"]);
assert.equal(progress.find((p) => p.badge.id === "techniques-10")!.left, 1); // 앞으로 1개
assert.equal(progress.find((p) => p.badge.id === "sessions-50")!.left, 38);

assert.deepEqual(newBadges(progress, ["first-session", "sessions-10"]).map((b) => b.id), ["weeks-4", "first-tap"]);
assert.deepEqual(newBadges(progress, earned), []);

// 최장 연속 주: 11-02·11-09 주 연속(2) / 10-05~10-19 3주 연속 → 3
assert.equal(bestWeekStreak(["2026-11-10", "2026-11-03", "2026-10-06", "2026-10-13", "2026-10-15", "2026-10-21"]), 3);
assert.equal(bestWeekStreak(["2026-12-31", "2027-01-05"]), 2); // 연말을 넘는 연속 주
assert.equal(bestWeekStreak([]), 0);

console.log("badges: all checks passed");

// 쉬는 주는 최장 연속을 이어 주기만 한다 (10-20, 10-27, [11-02 쉼], 11-09 → 3주)
assert.equal(bestWeekStreak(["2026-10-20", "2026-10-27", "2026-11-10"]), 2);
assert.equal(bestWeekStreak(["2026-10-20", "2026-10-27", "2026-11-10"], ["2026-11-02"]), 3);
console.log("badges: rest weeks OK");
