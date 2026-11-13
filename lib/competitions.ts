// 대회 일정. 공개 자료(공식 홈페이지·공지)를 확인해 앱에 함께 넣는다. 앱은 외부에서 일정을 불러오지 않는다.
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
  tentative: boolean;
  sources: string[];
  verifiedAt: string;
}

export type FormatFilter = "" | "도복" | "노기";

const MS_PER_DAY = 86_400_000;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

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

// 홈 카드: 관심 대회가 다가오고 있으면 그것만(최대 limit개), 없으면 가장 가까운 대회 limit개.
export function homeCompetitions(list: Competition[], todayIso: string, starred: string[], limit: number) {
  const upcoming = upcomingCompetitions(list, todayIso);
  const mine = upcoming.filter((c) => starred.includes(c.id));
  return { starred: mine.length > 0, items: (mine.length > 0 ? mine : upcoming).slice(0, limit) };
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
  const one = (iso: string) => {
    const d = new Date(`${iso}T00:00:00Z`);
    return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${WEEKDAYS[d.getUTCDay()]})`;
  };
  return c.endDate && c.endDate !== c.startDate ? `${one(c.startDate)} ~ ${one(c.endDate)}` : one(c.startDate);
}

export function dDayLabel(c: Competition, todayIso: string): string {
  const days = daysBetween(todayIso, c.startDate);
  if (days > 0) return `D-${days}`;
  return "진행 중";
}

// 접수 마감 안내: 마감일을 모르면 null.
export function deadlineLabel(c: Competition, todayIso: string): string | null {
  if (!c.registrationDeadline) return null;
  const days = daysBetween(todayIso, c.registrationDeadline);
  if (days < 0) return "접수 마감";
  if (days === 0) return "오늘 접수 마감";
  return `접수 마감 D-${days}`;
}

// "내 캘린더에 추가": 기기 안에서 .ics 파일을 만든다 (하루 종일 일정, 종료일은 다음 날로 적는 것이 표준).
const icsDate = (iso: string) => iso.replace(/-/g, "");
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
const nextDay = (iso: string) => new Date(Date.parse(iso) + MS_PER_DAY).toISOString().slice(0, 10);

export function buildIcs(c: Competition, nowIso: string): string {
  const description = [c.divisions && `부문: ${c.divisions}`, c.note, c.url].filter(Boolean).join("\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//matnote//competitions//KO",
    "BEGIN:VEVENT",
    `UID:${c.id}@matnote`,
    `DTSTAMP:${nowIso.replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${icsDate(c.startDate)}`,
    `DTEND;VALUE=DATE:${icsDate(nextDay(c.endDate ?? c.startDate))}`,
    `SUMMARY:${icsText(c.name)}`,
    ...(c.venue || c.city ? [`LOCATION:${icsText([c.city, c.venue].filter(Boolean).join(" "))}`] : []),
    ...(description ? [`DESCRIPTION:${icsText(description)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
