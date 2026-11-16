// 대회 일정. 공개 자료(공식 홈페이지·공지)를 확인해 앱에 함께 넣는다. 앱은 외부에서 일정을 불러오지 않는다.
import { koreanDate } from "./date.ts";

export const COMPETITION_FORMATS = ["도복", "노기", "도복·노기"] as const;

export interface Competition {
  id: string;
  name: string;
  organizer?: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string;
  city?: string;
  venue?: string;
  format?: (typeof COMPETITION_FORMATS)[number];
  divisions?: string;
  registrationDeadline?: string;
  url?: string;
  note?: string; // 참가 전에 꼭 알아야 할 주의 (예: 일반 참가 불가)
  rules?: string; // 요강에 적힌 경기 규정 (예: "IBJJF 기반"). 요강에 없으면 비워 둔다
  rulesNote?: string; // 그 대회만의 특별 규정 요약 (요강을 보고 직접 쓴 짧은 설명)
  tentative: boolean;
  sources: string[];
  verifiedAt: string;
}

export type FormatFilter = "" | "도복" | "노기";

const MS_PER_DAY = 86_400_000;

// 날짜 문자열(YYYY-MM-DD)끼리 비교한다. 시간대 영향을 받지 않도록 UTC 자정으로 계산한다.
export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / MS_PER_DAY);
}

// 끝나지 않은 대회만, 가까운 날짜 순. "도복·노기" 대회는 두 필터 모두에 나온다.
export function upcomingCompetitions(list: Competition[], todayIso: string, format: FormatFilter = ""): Competition[] {
  return list
    .filter((c) => (c.endDate ?? c.startDate) >= todayIso)
    .filter((c) => !format || !c.format || c.format.includes(format))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name, "ko"));
}

export function groupByMonth(list: Competition[]): { month: string; items: Competition[] }[] {
  const groups = new Map<string, Competition[]>();
  list.forEach((c) => {
    const [y, m] = c.startDate.split("-");
    const key = `${y}년 ${Number(m)}월`;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  });
  return [...groups].map(([month, items]) => ({ month, items }));
}

export function formatDateRange(c: Competition): string {
  return c.endDate && c.endDate !== c.startDate ? `${koreanDate(c.startDate)} ~ ${koreanDate(c.endDate)}` : koreanDate(c.startDate);
}

export function dDayLabel(c: Competition, todayIso: string): string {
  const days = daysBetween(todayIso, c.startDate);
  if (days > 0) return `D-${days}`;
  return "진행 중";
}

// 접수 마감 안내: 마감일을 모르면 null.
// 접수 마감까지 남은 날 (마감일이 없으면 null, 지났으면 음수).
export function deadlineDays(c: Competition, todayIso: string): number | null {
  return c.registrationDeadline ? daysBetween(todayIso, c.registrationDeadline) : null;
}

// 시·도 단위 지역 ("경기 평택" → "경기"). 장소가 아직 없으면 "장소 미정".
export const UNKNOWN_REGION = "장소 미정";
export const regionOf = (c: Competition) => c.city?.split(" ")[0] || UNKNOWN_REGION;

export function deadlineLabel(c: Competition, todayIso: string): string | null {
  const days = deadlineDays(c, todayIso);
  if (days === null) return null;
  if (days < 0) return "접수 마감";
  if (days === 0) return "오늘 접수 마감";
  return `접수 마감 D-${days}`;
}

// "내 캘린더에 추가": 기기 안에서 .ics 파일을 만든다 (하루 종일 일정, 종료일은 다음 날로 적는 것이 표준).
export const icsDate = (iso: string) => iso.replace(/-/g, "");
export const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
export const icsStamp = (nowIso: string) => `${nowIso.replace(/[-:]/g, "").slice(0, 15)}Z`;
const nextDay = (iso: string) => new Date(Date.parse(iso) + MS_PER_DAY).toISOString().slice(0, 10);
// 하루 종일 일정은 그날 0시에 시작하므로 15시간 전 = 전날 오전 9시에 휴대폰 캘린더가 알려 준다.
const DAY_BEFORE_9AM = "-PT15H";

const ICS_LINE_OCTETS = 75;
const utf8 = new TextEncoder();

// 캘린더 파일 표준(RFC 5545): 한 줄은 75바이트까지, 넘으면 글자 경계에서 줄을 나누고 다음 줄을 공백으로 시작한다.
export function icsFold(line: string) {
  if (utf8.encode(line).length <= ICS_LINE_OCTETS) return line;
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  let limit = ICS_LINE_OCTETS;
  for (const ch of line) {
    const size = utf8.encode(ch).length;
    if (bytes + size > limit) {
      parts.push(current);
      current = "";
      bytes = 0;
      limit = ICS_LINE_OCTETS - 1; // 이어지는 줄 맨 앞 공백 1바이트
    }
    current += ch;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export const icsJoin = (lines: string[]) => lines.map(icsFold).join("\r\n");

export function icsAlarm(trigger: string, message: string) {
  return ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(message)}`, `TRIGGER:${trigger}`, "END:VALARM"];
}

function allDayEvent(uid: string, nowIso: string, start: string, end: string, summary: string, extra: string[]) {
  return ["BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${icsStamp(nowIso)}`, `DTSTART;VALUE=DATE:${icsDate(start)}`,
    `DTEND;VALUE=DATE:${icsDate(nextDay(end))}`, `SUMMARY:${icsText(summary)}`, ...extra, "END:VEVENT"];
}

// 대회 일정(전날 알림) + 아직 접수 중이면 접수 마감일(전날 알림)도 함께 넣는다.
// todayIso: 기기 시간대 기준 오늘(한국 새벽에도 이미 지난 마감일을 넣지 않도록). 생략하면 UTC 날짜.
export function buildIcs(c: Competition, nowIso: string, todayIso = nowIso.slice(0, 10)): string {
  const description = [c.divisions && `부문: ${c.divisions}`, c.note, c.url].filter(Boolean).join("\n");
  const event = allDayEvent(`${c.id}@matnote`, nowIso, c.startDate, c.endDate ?? c.startDate, c.name, [
    ...(c.venue || c.city ? [`LOCATION:${icsText([c.city, c.venue].filter(Boolean).join(" "))}`] : []),
    ...(description ? [`DESCRIPTION:${icsText(description)}`] : []),
    ...icsAlarm(DAY_BEFORE_9AM, `내일 ${c.name}`),
  ]);
  const deadline = c.registrationDeadline && c.registrationDeadline >= todayIso
    ? allDayEvent(`${c.id}-deadline@matnote`, nowIso, c.registrationDeadline, c.registrationDeadline, `접수 마감: ${c.name}`,
      icsAlarm(DAY_BEFORE_9AM, `내일 ${c.name} 접수 마감`))
    : [];
  return icsJoin(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//matnote//competitions//KO", ...event, ...deadline, "END:VCALENDAR"]);
}
