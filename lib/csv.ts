import type { SparringEvent, TrainingSession } from "./db";
import { SESSION_TYPE_LABELS } from "./constants.ts";

// 엑셀·구글 시트용 기록 표. 런타임 import 없이 순수 함수만 둔다 (node로 csv.check.ts 실행).
const FORMULA_START = /^[=+\-@\t\r]/;

// 쉼표·따옴표·줄바꿈이 있으면 따옴표로 감싸고, 수식으로 실행될 수 있는 값은 앞에 '를 붙여 글자로 둔다.
export function csvCell(value: string | number): string {
  let s = String(value);
  if (FORMULA_START.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: (string | number)[][]): string {
  // 맨 앞 BOM: 엑셀이 한글을 깨뜨리지 않고 UTF-8로 읽게 한다.
  return "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}

export function sessionRows(sessions: TrainingSession[], events: SparringEvent[], names: Map<number, string>) {
  const header = ["날짜", "유형", "시간(분)", "배운 기술", "스파링 성공", "스파링 허용", "만족도", "메모", "잘 됨", "어려웠음"];
  const rows = [...sessions].sort((a, b) => a.date.localeCompare(b.date)).map((s) => {
    const mine = events.filter((e) => e.sessionId === s.id);
    const won = mine.filter((e) => e.result === "tapped").length;
    const nameList = (ids: number[] = []) => ids.map((id) => names.get(id) ?? "삭제된 기술").join(", ");
    return [s.date, SESSION_TYPE_LABELS[s.type], s.durationMin, nameList(s.techniqueIds), won, mine.length - won, s.satisfaction ?? "", s.note ?? "", nameList(s.goodTechniqueIds), nameList(s.hardTechniqueIds)];
  });
  return [header, ...rows];
}
