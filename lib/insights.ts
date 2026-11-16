import type { Belt, SessionType, SparringEvent, SparringResult, TrainingSession } from "./db";
import { BELTS, SESSION_TYPES } from "./constants.ts";

// 런타임 import 없이 순수 함수만 둔다 (node로 insights.check.ts를 바로 실행하기 위함).
// 날짜는 YYYY-MM-DD 문자열을 UTC 자정으로 해석해 계산하므로 기기 시간대와 무관하다.
const MS_PER_DAY = 86_400_000;
export const DAYS_PER_WEEK = 7;
const MONTHS_PER_YEAR = 12;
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
// 쉬는 주(restWeeks, 그 주 월요일 날짜): 부상·휴식으로 쉰 주는 세지 않되 연속을 끊지도 않는다.
function countBack(start: string, ok: (week: string) => boolean, rest: Set<string>) {
  let cursor = start;
  let streak = 0;
  while (ok(cursor) || rest.has(cursor)) {
    if (ok(cursor)) streak += 1;
    cursor = shiftDays(cursor, -DAYS_PER_WEEK);
  }
  return streak;
}

export function trainingWeekStreak(sessionDates: string[], today: string, restWeeks: string[] = []) {
  const weeks = new Set(sessionDates.map(weekStart));
  const thisWeek = weekStart(today);
  // 이번 주는 아직 진행 중이라, 수련하지 않았으면 지난주부터 센다.
  const start = weeks.has(thisWeek) ? thisWeek : shiftDays(thisWeek, -DAYS_PER_WEEK);
  return countBack(start, (w) => weeks.has(w), new Set(restWeeks));
}

// 주간 목표를 채운 주가 몇 주 이어졌는지. 이번 주는 이미 채웠을 때만 센다(아직 진행 중이므로).
// ponytail: 지난 주들도 지금 목표로 판단한다. 목표 변경 이력이 필요해지면 주별 목표를 따로 저장.
export function goalWeekStreak(sessionDates: string[], today: string, goal: number, restWeeks: string[] = []) {
  const perWeek = new Map<string, number>();
  sessionDates.forEach((d) => perWeek.set(weekStart(d), (perWeek.get(weekStart(d)) ?? 0) + 1));
  const met = (week: string) => (perWeek.get(week) ?? 0) >= goal;
  const thisWeek = weekStart(today);
  const start = met(thisWeek) ? thisWeek : shiftDays(thisWeek, -DAYS_PER_WEEK);
  return countBack(start, met, new Set(restWeeks));
}

// 지난주(월~일) 요약: 홈 "지난주 요약" 카드용. 주 초(월·화)에만 보여 준다.
const RECAP_WEEKDAYS = [1, 2]; // 월, 화
export const isRecapDay = (todayIso: string) => RECAP_WEEKDAYS.includes(new Date(Date.parse(todayIso)).getUTCDay());

const RECAP_TECHNIQUE_LIMIT = 6;

export function lastWeekSummary(sessions: TrainingSession[], todayIso: string) {
  const from = shiftDays(weekStart(todayIso), -DAYS_PER_WEEK);
  const to = shiftDays(from, DAYS_PER_WEEK - 1);
  const inWeek = sessions.filter((s) => s.date >= from && s.date <= to);
  // 지난주 체크한 기술 (많이 한 순, 최대 6개) — 월요일 복습 목록에 쓴다.
  const techniqueIds = topPracticed(inWeek, RECAP_TECHNIQUE_LIMIT).map((t) => t.techniqueId);
  return { from, count: inWeek.length, minutes: inWeek.reduce((sum, s) => sum + s.durationMin, 0), techniqueIds };
}

export const REVIEW_AFTER_DAYS = 14;

// 즐겨찾기 중 오래 안 한 기술: 한 번도 안 한 것 먼저, 그다음 오래된 순. lastPracticed는 기술 이름 → 마지막 연습일.
export function techniquesToReview(favorites: string[], lastPracticed: Map<string, string>, today: string, limit: number) {
  return favorites
    .map((name) => {
      const last = lastPracticed.get(name);
      const daysAgo = last ? Math.round((Date.parse(today) - Date.parse(last)) / MS_PER_DAY) : null;
      return { name, daysAgo };
    })
    .filter((t) => t.daysAgo === null || t.daysAgo >= REVIEW_AFTER_DAYS)
    .sort((a, b) => (b.daysAgo ?? Infinity) - (a.daysAgo ?? Infinity))
    .slice(0, limit);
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

// 수련 유형(수업·오픈매트·드릴)별 횟수와 시간. 기록이 있는 유형만.
export function typeBreakdown(sessions: TrainingSession[]): { type: SessionType; count: number; minutes: number }[] {
  return SESSION_TYPES.map((type) => {
    const mine = sessions.filter((s) => s.type === type);
    return { type, count: mine.length, minutes: mine.reduce((sum, s) => sum + s.durationMin, 0) };
  }).filter((r) => r.count > 0);
}

// 상대 벨트별 스파링 성공·당함. 기록이 있는 벨트만, 화이트→블랙 순.
export function resultsByBelt(events: SparringEvent[]): { belt: Belt; won: number; lost: number }[] {
  return BELTS.map((belt) => {
    const mine = events.filter((e) => e.partnerBelt === belt);
    const won = mine.filter((e) => e.result === "tapped").length;
    return { belt, won, lost: mine.length - won };
  }).filter((r) => r.won + r.lost > 0);
}

export const CHART_MONTHS = 6;

// 최근 N개월(이번 달 포함) 달마다 수련 횟수. 기록이 없는 달도 0으로 채운다.
export function monthlyCounts(sessionDates: string[], todayIso: string, months = CHART_MONTHS) {
  const [y, m] = todayIso.split("-").map(Number);
  const keys = Array.from({ length: months }, (_, i) => {
    const total = y * MONTHS_PER_YEAR + (m - 1) - (months - 1 - i);
    return `${Math.floor(total / MONTHS_PER_YEAR)}-${String((total % MONTHS_PER_YEAR) + 1).padStart(2, "0")}`;
  });
  const counts = new Map(keys.map((k) => [k, 0]));
  sessionDates.forEach((d) => {
    const k = d.slice(0, 7);
    if (counts.has(k)) counts.set(k, counts.get(k)! + 1);
  });
  return keys.map((month) => ({ month, count: counts.get(month)! }));
}

// 두 날짜 사이 꽉 찬 개월 수 (날짜가 덜 지났으면 그달은 세지 않는다). 미래 날짜는 0.
export function monthsBetween(fromIso: string, todayIso: string) {
  const [fy, fm, fd] = fromIso.split("-").map(Number);
  const [ty, tm, td] = todayIso.split("-").map(Number);
  // 1월 31일 → 2월 28일(말일)처럼 이번 달에 그 날짜가 없으면 말일에 한 달을 채운 것으로 본다.
  const lastDayOfMonth = new Date(Date.UTC(ty, tm, 0)).getUTCDate();
  const notYet = td < fd && td !== lastDayOfMonth;
  return Math.max(0, (ty - fy) * MONTHS_PER_YEAR + (tm - fm) - (notYet ? 1 : 0));
}

function monthsLabel(months: number) {
  if (months < MONTHS_PER_YEAR) return `${months}개월`;
  const rest = months % MONTHS_PER_YEAR;
  return `${Math.floor(months / MONTHS_PER_YEAR)}년${rest ? ` ${rest}개월` : ""}`;
}

// 승급 후 경과: 한 달 미만은 일, 1년 미만은 개월, 그 이상은 년·개월.
export function elapsedLabel(fromIso: string, todayIso: string) {
  const months = monthsBetween(fromIso, todayIso);
  if (months >= 1) return monthsLabel(months);
  return `${Math.max(0, Math.round((Date.parse(todayIso) - Date.parse(fromIso)) / MS_PER_DAY))}일`;
}

// 다음 띠 최소 기준(IBJJF)까지 남은 기간 안내.
export function untilNextBeltLabel(fromIso: string, todayIso: string, minMonths: number) {
  const left = minMonths - monthsBetween(fromIso, todayIso);
  return left <= 0 ? "최소 기간을 채웠어요" : `최소 기간까지 약 ${monthsLabel(left)} 남음`;
}

export function formatMinutes(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes}분`;
  return minutes === 0 ? `${hours}시간` : `${hours}시간 ${minutes}분`;
}
