// 실행: node lib/reminders.check.ts. 실패 시 예외로 종료한다.
import assert from "node:assert/strict";
import { icsFold } from "./competitions.ts";
import { buildPracticeReminderIcs, firstPracticeDate, googleCalendarUrl } from "./reminders.ts";

// 2026-11-14는 토요일(6)
assert.equal(firstPracticeDate([6], "2026-11-14"), "2026-11-14"); // 오늘이 고른 요일이면 오늘부터
assert.equal(firstPracticeDate([1, 3, 5], "2026-11-14"), "2026-11-16"); // 다음 월요일
assert.equal(firstPracticeDate([0], "2026-12-31"), "2027-01-03"); // 연말 경계(일요일)

const ORIGIN = "https://example.test";
const reminder = { days: [5, 1, 3, 1], time: "19:30", durationMin: 90 };
const ics = buildPracticeReminderIcs(reminder, "2026-11-14", "2026-11-14T09:00:00.000Z", ORIGIN);
const lines = ics.split("\r\n");
assert.ok(lines.includes("DTSTART:20261116T193000"), "현지 시각, 첫 월요일 19:30");
assert.ok(lines.includes("RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR"), "중복 제거·요일 순서");
assert.ok(lines.includes("DURATION:PT90M"));
assert.ok(lines.includes("TRIGGER:-PT30M"), "30분 전 알림");
assert.ok(lines.includes(`URL:${ORIGIN}/record/`), "지금 열린 주소로 링크");
assert.equal(lines[0], "BEGIN:VCALENDAR");
assert.equal(lines.at(-1), "END:VCALENDAR");
// 줄 접기: 모든 줄 75바이트 이하, 이어진 줄은 공백으로 시작하고 펼치면 원래 내용
const enc = new TextEncoder();
assert.ok(lines.every((l) => enc.encode(l).length <= 75), "75바이트 이하");
assert.ok(ics.replace(/\r\n /g, "").includes("DESCRIPTION:수련 끝나면 오늘 배운 기술을 매트노트에 기록하세요.\\nhttps://example.test/record/"));
assert.equal(icsFold("짧은 줄"), "짧은 줄");

// 구글 캘린더 주소: 시작·끝(90분 뒤)·반복 규칙
const g = new URL(googleCalendarUrl(reminder, "2026-11-14", ORIGIN));
assert.equal(g.hostname, "calendar.google.com");
assert.equal(g.searchParams.get("dates"), "20261116T193000/20261116T210000");
assert.equal(g.searchParams.get("recur"), "RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR");
assert.equal(new URL(googleCalendarUrl({ days: [6], time: "23:30", durationMin: 60 }, "2026-11-14", ORIGIN)).searchParams.get("dates"), "20261114T233000/20261115T003000"); // 자정 넘김

console.log("reminders: all checks passed");
