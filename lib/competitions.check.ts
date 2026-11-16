// 실행: npm test. 대회 일정 정렬·필터·날짜 표기와 실제 데이터 형식을 확인한다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMPETITION_FORMATS, type Competition, UNKNOWN_REGION, buildIcs, dDayLabel, deadlineDays, deadlineLabel, formatDateRange, groupByMonth, regionOf, upcomingCompetitions } from "./competitions.ts";

const base = { tentative: false, sources: ["https://example.com"], verifiedAt: "2026-11-13" };
const FIXTURE: Competition[] = [
  { ...base, id: "c", name: "다 대회", startDate: "2027-01-10", format: "노기" },
  { ...base, id: "a", name: "가 대회", startDate: "2026-11-01" },
  { ...base, id: "b", name: "나 대회", startDate: "2026-11-12", endDate: "2026-11-14", format: "도복·노기" },
  { ...base, id: "d", name: "라 대회", startDate: "2026-12-05", format: "도복", registrationDeadline: "2026-11-20" },
];
const TODAY = "2026-11-13";

assert.deepEqual(upcomingCompetitions(FIXTURE, TODAY).map((c) => c.id), ["b", "d", "c"]);
assert.deepEqual(upcomingCompetitions(FIXTURE, TODAY, "노기").map((c) => c.id), ["b", "c"]);
assert.deepEqual(upcomingCompetitions(FIXTURE, TODAY, "도복").map((c) => c.id), ["b", "d"]);
assert.deepEqual(groupByMonth(upcomingCompetitions(FIXTURE, TODAY)).map((g) => g.month), ["2026년 11월", "2026년 12월", "2027년 1월"]);
assert.equal(formatDateRange(FIXTURE[2]), "11월 12일(목) ~ 11월 14일(토)");
assert.equal(dDayLabel(FIXTURE[3], TODAY), "D-22");
assert.equal(dDayLabel(FIXTURE[2], TODAY), "진행 중");
assert.equal(deadlineLabel(FIXTURE[3], TODAY), "접수 마감 D-7");
assert.equal(deadlineLabel(FIXTURE[3], "2026-11-21"), "접수 마감");
assert.equal(deadlineLabel(FIXTURE[0], TODAY), null);

const data = JSON.parse(readFileSync(new URL("../data/competitions.json", import.meta.url), "utf8")) as Competition[];
const ISO = /^\d{4}-\d{2}-\d{2}$/;
assert.equal(new Set(data.map((c) => c.id)).size, data.length, "대회 id 중복");
for (const c of data) {
  assert.ok(ISO.test(c.startDate) && (!c.endDate || (ISO.test(c.endDate) && c.endDate >= c.startDate)), `${c.name} 날짜`);
  assert.ok(!c.registrationDeadline || ISO.test(c.registrationDeadline), `${c.name} 마감일`);
  assert.ok(!c.format || (COMPETITION_FORMATS as readonly string[]).includes(c.format), `${c.name} 형식`);
  assert.ok(c.sources.length > 0 && c.sources.every((u) => /^https:\/\//.test(u)), `${c.name} 출처`);
  assert.ok(!c.url || /^https?:\/\//.test(c.url), `${c.name} 링크`);
  assert.ok(!/010[- ]?\d{3,4}[- ]?\d{4}/.test(JSON.stringify(c)), `${c.name} 휴대폰 번호`);
}
console.log(`competitions.check OK (데이터 ${data.length}개)`);

const ics = buildIcs({ ...FIXTURE[2], venue: "체육관, 2층" }, "2026-11-13T09:30:00.000Z");
assert.ok(ics.includes("DTSTART;VALUE=DATE:20261112") && ics.includes("DTEND;VALUE=DATE:20261115"), "하루 종일 일정 기간");
assert.ok(ics.includes("LOCATION:체육관\\, 2층"), "쉼표 이스케이프");
assert.ok(ics.includes("DTSTAMP:20261113T093000Z"));
assert.ok(ics.split("\r\n").length > 5);
assert.ok(ics.includes("TRIGGER:-PT15H"), "전날 오전 9시 알림");
const withDeadline = buildIcs(FIXTURE.find((c) => c.id === "d")!, "2026-11-13T09:30:00.000Z");
assert.equal(withDeadline.match(/BEGIN:VEVENT/g)?.length, 2, "접수 중이면 마감일 일정도");
assert.ok(withDeadline.includes("SUMMARY:접수 마감: 라 대회") && withDeadline.includes("DTSTART;VALUE=DATE:20261120"));
assert.equal(buildIcs(FIXTURE.find((c) => c.id === "d")!, "2026-11-21T09:30:00.000Z").match(/BEGIN:VEVENT/g)?.length, 1, "마감 지나면 대회만");
console.log("competitions: ics OK");

// 지역(시·도)과 마감까지 남은 날
const regionBase: Competition = { id: "r", name: "지역 대회", startDate: "2026-12-01", tentative: false, sources: [], verifiedAt: "2026-11-16" };
assert.equal(regionOf({ ...regionBase, city: "경기 평택" }), "경기");
assert.equal(regionOf(regionBase), UNKNOWN_REGION);
assert.equal(deadlineDays({ ...regionBase, registrationDeadline: "2026-11-20" }, "2026-11-16"), 4);
assert.equal(deadlineDays(regionBase, "2026-11-16"), null);
console.log("competitions: region·deadline OK");
