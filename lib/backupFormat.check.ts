// 실행: npm test. 실패 시 예외로 종료한다.
import assert from "node:assert/strict";
import { isBackupDue, parseBackup } from "./backupFormat.ts";
import { toggleFavorite } from "./favorites.ts";

const valid = {
  app: "matnote",
  version: 1,
  exportedAt: "2026-11-12T03:00:00.000Z",
  data: {
    settings: [{ id: 1, belt: "blue", stripes: 2 }],
    sessions: [{ id: 1, date: "2026-11-12", type: "class", durationMin: 60, techniqueIds: [2], note: "메모" }],
    techniques: [{ id: 2, nameKo: "암바", position: "가드", isCustom: false }],
    sparringEvents: [{ id: 1, sessionId: 1, date: "2026-11-12", roundNo: 1, partnerBelt: "white", result: "tapped", techniqueId: 2 }],
  },
};

const parsed = parseBackup(JSON.stringify(valid));
assert.equal(parsed.data.sessions.length, 1);

// 스키마에 없는 필드(예: 상대 이름)는 버려진다.
const withExtra = structuredClone(valid) as typeof valid & { data: { sparringEvents: Record<string, unknown>[] } };
withExtra.data.sparringEvents[0].partnerName = "홍길동";
assert.equal("partnerName" in parseBackup(JSON.stringify(withExtra)).data.sparringEvents[0], false);

assert.throws(() => parseBackup("not json"), /JSON 파일이 아니에요/);
assert.throws(() => parseBackup(JSON.stringify({ ...valid, app: "other" })), /백업 파일이 아니/);
assert.throws(() => parseBackup(JSON.stringify({ ...valid, version: 2 })), /백업 파일이 아니/);
const badBelt = structuredClone(valid);
badBelt.data.settings[0].belt = "red";
assert.throws(() => parseBackup(JSON.stringify(badBelt)), /백업 파일이 아니/);

const now = new Date("2026-11-12T03:00:00.000Z");
assert.equal(isBackupDue(undefined, now, false), false);
assert.equal(isBackupDue(undefined, now, true), true);
assert.equal(isBackupDue("2026-11-01T03:00:00.000Z", now, true), false); // 11일
assert.equal(isBackupDue("2026-10-29T03:00:00.000Z", now, true), true); // 14일

console.log("backupFormat: all checks passed");

// 즐겨찾기: 예전 백업(없음)도 열리고, 있으면 그대로 복원된다.
assert.equal(parseBackup(JSON.stringify(valid)).data.settings[0].favoriteTechniques, undefined);
const withFavorites = structuredClone(valid) as typeof valid & { data: { settings: Record<string, unknown>[] } };
withFavorites.data.settings[0].favoriteTechniques = ["암바"];
withFavorites.data.settings[0].favoriteDojos = ["seoul-001"];
assert.deepEqual(parseBackup(JSON.stringify(withFavorites)).data.settings[0].favoriteDojos, ["seoul-001"]);
assert.deepEqual(toggleFavorite(undefined, "암바"), ["암바"]);
assert.deepEqual(toggleFavorite(["암바", "기무라"], "암바"), ["기무라"]);
withFavorites.data.settings[0].favoriteCompetitions = ["comp-001"];
assert.deepEqual(parseBackup(JSON.stringify(withFavorites)).data.settings[0].favoriteCompetitions, ["comp-001"]);
console.log("backupFormat: favorites OK");

// 주간 목표: 1~7회만 허용, 예전 백업(없음)도 열린다.
withFavorites.data.settings[0].weeklyGoal = 3;
assert.equal(parseBackup(JSON.stringify(withFavorites)).data.settings[0].weeklyGoal, 3);
withFavorites.data.settings[0].weeklyGoal = 9;
assert.throws(() => parseBackup(JSON.stringify(withFavorites)));
console.log("backupFormat: weeklyGoal OK");

// 기술 메모: 예전 백업(없음)도 열리고, 있으면 복원된다. 빈 메모는 거부.
const withNotes = structuredClone(valid) as typeof valid & { data: Record<string, unknown> };
assert.equal(parseBackup(JSON.stringify(withNotes)).data.techniqueNotes, undefined);
withNotes.data.techniqueNotes = [{ nameKo: "암바", text: "엉덩이를 높게", updatedAt: "2026-11-13T12:00:00.000Z" }];
assert.equal(parseBackup(JSON.stringify(withNotes)).data.techniqueNotes?.[0].text, "엉덩이를 높게");
withNotes.data.techniqueNotes = [{ nameKo: "암바", text: "", updatedAt: "2026-11-13T12:00:00.000Z" }];
assert.throws(() => parseBackup(JSON.stringify(withNotes)));
console.log("backupFormat: techniqueNotes OK");

// 내 도장(직접 적은 이름·메모)도 백업에 들어가고, 너무 긴 이름은 거부한다.
const dojoSettings: { id: number; belt: string; stripes: number; myDojos: { name: string; memo?: string }[] } = { id: 1, belt: "white", stripes: 0, myDojos: [{ name: "우리동네 주짓수", memo: "토요일 오픈매트" }] };
const withDojos = { ...valid, data: { ...valid.data, settings: [dojoSettings] } };
assert.equal(parseBackup(JSON.stringify(withDojos)).data.settings[0].myDojos?.[0].name, "우리동네 주짓수");
dojoSettings.myDojos = [{ name: "가".repeat(41) }];
assert.throws(() => parseBackup(JSON.stringify(withDojos)));
console.log("backupFormat: myDojos OK");

// 쉬는 주도 백업에 들어간다 (날짜 형식만 허용)
const restSettings: { id: number; belt: string; stripes: number; restWeeks: string[] } = { id: 1, belt: "white", stripes: 0, restWeeks: ["2026-11-09"] };
assert.deepEqual(parseBackup(JSON.stringify({ ...valid, data: { ...valid.data, settings: [restSettings] } })).data.settings[0].restWeeks, ["2026-11-09"]);
restSettings.restWeeks = ["지난주"];
assert.throws(() => parseBackup(JSON.stringify({ ...valid, data: { ...valid.data, settings: [restSettings] } })));
console.log("backupFormat: restWeeks OK");

// 이름이 바뀐 기술은 두 메모가 합쳐져 입력 제한(2000자)을 넘을 수 있다 — 그런 백업도 다시 복원돼야 한다.
const longNote = { nameKo: "아오키 락", text: "가".repeat(8006), updatedAt: "2026-11-18T00:00:00.000Z" };
assert.equal(parseBackup(JSON.stringify({ ...valid, data: { ...valid.data, techniqueNotes: [longNote] } })).data.techniqueNotes?.[0].text.length, 8006);
assert.throws(() => parseBackup(JSON.stringify({ ...valid, data: { ...valid.data, techniqueNotes: [{ ...longNote, text: "" }] } })));
console.log("backupFormat: long technique note OK");

// 내 도장 오픈매트(요일·시간): 정상 값은 통과, 잘못된 요일·시간은 거부
const dojoBackup = (openMat: unknown) => JSON.stringify({ ...valid, data: { ...valid.data, settings: [{ id: 1, belt: "white", stripes: 0, myDojos: [{ name: "가", openMat }] }] } });
assert.deepEqual(parseBackup(dojoBackup({ days: [6], time: "14:00" })).data.settings[0].myDojos?.[0].openMat, { days: [6], time: "14:00" });
assert.throws(() => parseBackup(dojoBackup({ days: [7] })));
assert.throws(() => parseBackup(dojoBackup({ days: [6], time: "25:00" })));
console.log("backupFormat: open mat OK");

// 수련 만족도(1~5)와 기술별 잘 됨/어려웠음: 정상 값은 통과, 범위 밖 점수는 거부
const feelBackup = (satisfaction: number) => JSON.stringify({ ...valid, data: { ...valid.data, sessions: [{ id: 1, date: "2026-11-10", type: "class", durationMin: 60, techniqueIds: [1], satisfaction, goodTechniqueIds: [1], hardTechniqueIds: [] }] } });
assert.equal(parseBackup(feelBackup(4)).data.sessions[0].satisfaction, 4);
assert.deepEqual(parseBackup(feelBackup(4)).data.sessions[0].goodTechniqueIds, [1]);
assert.throws(() => parseBackup(feelBackup(6)));
console.log("backupFormat: satisfaction OK");
