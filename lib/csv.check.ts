// 실행: node lib/csv.check.ts. 실패 시 예외로 종료한다.
import assert from "node:assert/strict";
import type { SparringEvent, TrainingSession } from "./db";
import { csvCell, sessionRows, toCsv } from "./csv.ts";

assert.equal(csvCell("암바"), "암바");
assert.equal(csvCell("가, 나"), '"가, 나"');
assert.equal(csvCell('그는 "탭"'), '"그는 ""탭"""');
assert.equal(csvCell("첫 줄\n둘째 줄"), '"첫 줄\n둘째 줄"');
assert.equal(csvCell("=HYPERLINK(1)"), "'=HYPERLINK(1)"); // 수식 실행 방지
assert.equal(csvCell(60), "60");
assert.ok(toCsv([["a"]]).startsWith("\uFEFF"));

const sessions: TrainingSession[] = [
  { id: 2, date: "2026-11-12", type: "drill", durationMin: 30, techniqueIds: [9], note: "메모", satisfaction: 4, hardTechniqueIds: [9] },
  { id: 1, date: "2026-11-10", type: "class", durationMin: 60, techniqueIds: [1, 2], goodTechniqueIds: [1] },
];
const events: SparringEvent[] = [
  { sessionId: 1, date: "2026-11-10", roundNo: 1, partnerBelt: "blue", result: "tapped", techniqueId: 1 },
  { sessionId: 1, date: "2026-11-10", roundNo: 2, partnerBelt: "blue", result: "got_tapped", techniqueId: 2 },
];
const rows = sessionRows(sessions, events, new Map([[1, "암바"], [2, "기무라"]]));
assert.equal(rows.length, 3);
assert.deepEqual(rows[0], ["날짜", "유형", "시간(분)", "배운 기술", "스파링 성공", "스파링 허용", "메모", "만족도", "잘 됨", "어려웠음"]); // 기존 열 위치 유지, 새 열은 뒤에
assert.deepEqual(rows[1], ["2026-11-10", "수업", 60, "암바, 기무라", 1, 1, "", "", "암바", ""]); // 날짜순 정렬, 만족도 없으면 빈칸
assert.deepEqual(rows[2], ["2026-11-12", "드릴", 30, "삭제된 기술", 0, 0, "메모", 4, "", "삭제된 기술"]);

console.log("csv: all checks passed");
