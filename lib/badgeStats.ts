import { useSyncExternalStore } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { SETTINGS_ID, db } from "@/lib/db";
import { badgeProgress, bestWeekStreak } from "@/lib/badges";
import { useQuizProgress } from "@/lib/quizProgress";

// 업적 계산에 필요한 숫자를 기기 안의 기록에서 모은다.
// dates(날짜순)는 홈이 같은 한 번의 읽기로 주간 횟수·연속 기록을 계산하는 데 쓴다.
export async function loadRecordStats() {
  const [sessions, taps, settings] = await Promise.all([db.sessions.toArray(), db.sparringEvents.where("result").equals("tapped").count(), db.settings.get(SETTINGS_ID)]);
  const dates = sessions.map((s) => s.date).sort();
  return {
    dates,
    sessions: sessions.length,
    bestWeekStreak: bestWeekStreak(dates, settings?.restWeeks),
    techniques: new Set(sessions.flatMap((s) => s.techniqueIds)).size,
    taps,
  };
}

export type RecordStats = Awaited<ReturnType<typeof loadRecordStats>>;

// 이미 읽어 둔 기록 숫자로 업적 진행도를 계산한다 (홈처럼 한 번에 읽은 화면용).
export function useProgressFrom(stats: RecordStats | undefined) {
  const quiz = useQuizProgress();
  return stats ? badgeProgress({ ...stats, bestQuizStreak: quiz.best }) : undefined;
}

export const useBadgeProgress = () => useProgressFrom(useLiveQuery(loadRecordStats));

// 이미 축하를 본 배지 (이 기기 브라우저 저장소, "데이터 모두 지우기" 때 함께 지워짐).
const SEEN_KEY = "matnote.badgesSeen";
const CHANGE_EVENT = "matnote-badges";
let cache: { raw: string | null; value: string[] } | null = null;

function readSeen(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SEEN_KEY);
  } catch {
    return EMPTY; // 매번 같은 배열 (새 배열이면 화면이 끝없이 다시 그려진다)
  }
  if (cache?.raw === raw) return cache.value; // 같은 값이면 같은 배열(화면 무한 갱신 방지)
  let value: string[] = [];
  try {
    value = raw ? JSON.parse(raw) : [];
  } catch {
    value = [];
  }
  cache = { raw, value };
  return value;
}

const EMPTY: string[] = [];
const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

export const useSeenBadges = () => useSyncExternalStore(subscribe, readSeen, () => EMPTY);

export function markBadgesSeen(ids: string[]) {
  const merged = [...new Set([...readSeen(), ...ids])];
  if (merged.length === readSeen().length) return;
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(merged));
  } catch {
    // 저장이 막힌 환경
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
