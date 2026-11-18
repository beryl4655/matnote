// 내 도장의 오픈매트 요일·시간 (사용자가 직접 적은 것, 이 기기에만 저장).
export interface OpenMat {
  days: number[]; // 0=일 … 6=토
  time?: string; // "HH:MM", 모르면 비워 둔다
}

export const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
const UPCOMING_DAYS = 7;
const MS_PER_DAY = 86_400_000;

export interface UpcomingOpenMat {
  name: string;
  date: string;
  when: string; // "오늘", "내일", "토요일"
  time?: string;
}

const weekdayOf = (iso: string) => new Date(Date.parse(iso)).getUTCDay();
const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * MS_PER_DAY).toISOString().slice(0, 10);

export const openMatSummary = (o: OpenMat) => `${[...o.days].sort().map((d) => WEEKDAY_LABELS[d]).join("·")}${o.time ? ` ${o.time}` : ""}`;

// 오늘부터 7일 안에 있는 내 도장 오픈매트를 날짜·시간 순으로.
export function upcomingOpenMats(dojos: { name: string; openMat?: OpenMat }[], today: string): UpcomingOpenMat[] {
  const result: UpcomingOpenMat[] = [];
  for (let i = 0; i < UPCOMING_DAYS; i++) {
    const date = addDays(today, i);
    const day = weekdayOf(date);
    const when = i === 0 ? "오늘" : i === 1 ? "내일" : `${WEEKDAY_LABELS[day]}요일`;
    const todays = dojos.filter((d) => d.openMat?.days.includes(day))
      .map((d) => ({ name: d.name, date, when, time: d.openMat?.time }))
      .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
    result.push(...todays);
  }
  return result;
}
