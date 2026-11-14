import { useSyncExternalStore } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { badgeProgress, bestWeekStreak } from "@/lib/badges";
import { useQuizProgress } from "@/lib/quizProgress";

// 업적 계산에 필요한 숫자를 기기 안의 기록에서 모은다.
async function loadRecordStats() {
  const [sessions, taps] = await Promise.all([db.sessions.toArray(), db.sparringEvents.where("result").equals("tapped").count()]);
  return {
    sessions: sessions.length,
    bestWeekStreak: bestWeekStreak(sessions.map((s) => s.date)),
    techniques: new Set(sessions.flatMap((s) => s.techniqueIds)).size,
    taps,
  };
}

export function useBadgeProgress() {
  const stats = useLiveQuery(loadRecordStats);
  const quiz = useQuizProgress();
  return stats ? badgeProgress({ ...stats, bestQuizStreak: quiz.best }) : undefined;
}

// 이미 축하를 본 배지 (이 기기 브라우저 저장소, "데이터 모두 지우기" 때 함께 지워짐).
const SEEN_KEY = "matnote.badgesSeen";
const CHANGE_EVENT = "matnote-badges";
let cache: { raw: string | null; value: string[] } | null = null;

function readSeen(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SEEN_KEY);
  } catch {
    return [];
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
