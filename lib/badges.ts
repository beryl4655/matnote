// 업적(배지): 기록이 쌓이면 저절로 받는다. 기기 안의 기록으로만 계산한다.
// 런타임 import 없이 순수 함수만 둔다 (node로 badges.check.ts 실행).

export interface BadgeStats {
  sessions: number; // 수련 기록 수
  bestWeekStreak: number; // 지금까지 가장 길었던 연속 주
  techniques: number; // 한 번이라도 기록한 서로 다른 기술 수
  bestQuizStreak: number; // 퀴즈 최장 연속 일수
  taps: number; // 스파링에서 내가 탭을 받아 낸 횟수
}

type StatKey = keyof BadgeStats;

export interface Badge { id: string; icon: string; title: string; stat: StatKey; goal: number; unit: string }

export const BADGES: Badge[] = [
  { id: "first-session", icon: "🥋", title: "첫 기록", stat: "sessions", goal: 1, unit: "회" },
  { id: "sessions-10", icon: "🔟", title: "수련 10회", stat: "sessions", goal: 10, unit: "회" },
  { id: "sessions-50", icon: "💪", title: "수련 50회", stat: "sessions", goal: 50, unit: "회" },
  { id: "sessions-100", icon: "🏆", title: "수련 100회", stat: "sessions", goal: 100, unit: "회" },
  { id: "weeks-4", icon: "🔥", title: "4주 연속 수련", stat: "bestWeekStreak", goal: 4, unit: "주" },
  { id: "weeks-12", icon: "☄️", title: "12주 연속 수련", stat: "bestWeekStreak", goal: 12, unit: "주" },
  { id: "techniques-10", icon: "📗", title: "기술 10개 연습", stat: "techniques", goal: 10, unit: "개" },
  { id: "techniques-30", icon: "📘", title: "기술 30개 연습", stat: "techniques", goal: 30, unit: "개" },
  { id: "techniques-50", icon: "📚", title: "기술 50개 연습", stat: "techniques", goal: 50, unit: "개" },
  { id: "quiz-3", icon: "🧩", title: "퀴즈 3일 연속", stat: "bestQuizStreak", goal: 3, unit: "일" },
  { id: "quiz-7", icon: "🧠", title: "퀴즈 7일 연속", stat: "bestQuizStreak", goal: 7, unit: "일" },
  { id: "first-tap", icon: "🤝", title: "스파링 첫 탭", stat: "taps", goal: 1, unit: "회" },
];

export interface BadgeProgress { badge: Badge; earned: boolean; current: number; left: number }

export function badgeProgress(stats: BadgeStats): BadgeProgress[] {
  return BADGES.map((badge) => {
    const current = stats[badge.stat];
    return { badge, earned: current >= badge.goal, current, left: Math.max(0, badge.goal - current) };
  });
}

// 아직 확인하지 않은 새 배지 (홈에서 한 번 축하). seen: 이미 본 배지 id.
export function newBadges(progress: BadgeProgress[], seen: string[]) {
  return progress.filter((p) => p.earned && !seen.includes(p.badge.id)).map((p) => p.badge);
}

// 지금까지 가장 길었던 '주 1회 이상' 연속 주 수 (주는 월요일 시작, 날짜는 YYYY-MM-DD).
// 쉬는 주(restWeeks)는 연속을 이어 주기만 하고 세지는 않는다.
export function bestWeekStreak(sessionDates: string[], restWeeks: string[] = []) {
  const MS_PER_WEEK = 7 * 86_400_000;
  const weekIndex = (d: string) => {
    const t = Date.parse(d);
    const mondayOffset = (new Date(t).getUTCDay() + 6) % 7;
    return Math.round((t - mondayOffset * 86_400_000) / MS_PER_WEEK);
  };
  const trained = new Set(sessionDates.map(weekIndex));
  const all = [...new Set([...trained, ...restWeeks.map(weekIndex)])].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  all.forEach((w, i) => {
    if (i > 0 && w !== all[i - 1] + 1) run = 0;
    if (trained.has(w)) run += 1;
    best = Math.max(best, run);
  });
  return best;
}
