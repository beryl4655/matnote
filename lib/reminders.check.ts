// 실행: node lib/reminders.check.ts. 실패 시 예외로 종료한다.
import assert from "node:assert/strict";
import { buildPracticeReminderIcs, firstPracticeDate } from "./reminders.ts";

// 2026-11-14는 토요일(6)
assert.equal(firstPracticeDate([6], "2026-11-14"), "2026-11-14"); // 오늘이 고른 요일이면 오늘부터
assert.equal(firstPracticeDate([1, 3, 5], "2026-11-14"), "2026-11-16"); // 다음 월요일
assert.equal(firstPracticeDate([0], "2026-12-31"), "2027-01-03"); // 연말 경계(일요일)

const ics = buildPracticeReminderIcs({ days: [5, 1, 3, 1], time: "19:30", durationMin: 90 }, "2026-11-14", "2026-11-14T09:00:00.000Z");
const lines = ics.split("\r\n");
assert.ok(lines.includes("DTSTART:20261116T193000"), "현지 시각, 첫 월요일 19:30");
assert.ok(lines.includes("RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR"), "중복 제거·요일 순서");
assert.ok(lines.includes("DURATION:PT90M"));
assert.ok(lines.includes("TRIGGER:-PT30M"), "30분 전 알림");
assert.ok(lines.includes("URL:https://matnote.pages.dev/record/"));
assert.equal(lines[0], "BEGIN:VCALENDAR");
assert.equal(lines.at(-1), "END:VCALENDAR");

console.log("reminders: all checks passed");
