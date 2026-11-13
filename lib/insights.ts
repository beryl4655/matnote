import type { SparringEvent, SparringResult, TrainingSession } from "./db";

// 런타임 import 없이 순수 함수만 둔다 (node로 insights.check.ts를 바로 실행하기 위함).
// 날짜는 YYYY-MM-DD 문자열을 UTC 자정으로 해석해 계산하므로 기기 시간대와 무관하다.
const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
export const PATTERN_WINDOW_DAYS = 30;
export const MIN_SPARRING_FOR_PATTERN = 5;
export const TOP_TECHNIQUE_LIMIT = 5;

export function shiftDays(date: string, delta: number) {
  return new Date(Date.parse(date) + delta * MS_PER_DAY).toISOString().slice(0, 10);
}

// 주의 시작은 월요일.
export function weekStart(date: string) {
  const mondayOffset = (new Date(Date.parse(date)).getUTCDay() + 6) % DAYS_PER_WEEK;
  return shiftDays(date, -mondayOffset);
}

export function summarize(sessions: TrainingSession[], fromDate: string) {
  const inRange = sessions.filter((s) => s.date >= fromDate);
  return { count: inRange.length, minutes: inRange.reduce((sum, s) => sum + s.durationMin, 0) };
}

// 이번 주에 아직 수련하지 않았으면 지난주부터 센다 (주 중간에 연속 기록이 0으로 보이지 않도록).
export function trainingWeekStreak(sessionDates: string[], today: string) {
  const weeks = new Set(sessionDates.map(weekStart));
  let cursor = weekStart(today);
  if (!weeks.has(cursor)) cursor = shiftDays(cursor, -DAYS_PER_WEEK);
  let streak = 0;
  while (weeks.has(cursor)) {
    streak += 1;
    cursor = shiftDays(cursor, -DAYS_PER_WEEK);
  }
  return streak;
}

export function topTechniques(events: SparringEvent[], result: SparringResult, limit = TOP_TECHNIQUE_LIMIT) {
  return rankIds(events.filter((e) => e.result === result).map((e) => e.techniqueId), limit);
}

// 수련 기록에 체크한 기술을 많이 연습한 순으로.
export function topPracticed(sessions: TrainingSession[], limit = TOP_TECHNIQUE_LIMIT) {
  return rankIds(sessions.flatMap((s) => s.techniqueIds), limit);
}

function rankIds(ids: number[], limit: number) {
  const counts = new Map<number, number>();
  ids.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([techniqueId, count]) => ({ techniqueId, count }));
}

export function formatMinutes(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes}분`;
  return minutes === 0 ? `${hours}시간` : `${hours}시간 ${minutes}분`;
}
