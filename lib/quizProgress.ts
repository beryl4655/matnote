import { useSyncExternalStore } from "react";
import { EMPTY_PROGRESS, type QuizProgress, recordAnswer } from "@/lib/quiz";

// 퀴즈 기록은 놀이용이라 기록·백업과 따로 이 기기의 브라우저 저장소에 둔다 ("데이터 모두 지우기" 때 함께 지워짐).
const KEY = "matnote.quiz";
const CHANGE_EVENT = "matnote-quiz";
let cache: { raw: string | null; value: QuizProgress } | null = null;

function read(): QuizProgress {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // 저장소를 못 쓰면 빈 기록으로 본다.
  }
  if (cache && cache.raw === raw) return cache.value; // 같은 값이면 같은 객체(화면 무한 갱신 방지)
  let value = EMPTY_PROGRESS;
  try {
    value = raw ? { ...EMPTY_PROGRESS, ...JSON.parse(raw) } : EMPTY_PROGRESS;
  } catch {
    value = EMPTY_PROGRESS;
  }
  cache = { raw, value };
  return value;
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

export function useQuizProgress() {
  return useSyncExternalStore(subscribe, read, () => EMPTY_PROGRESS);
}

export function saveQuizAnswer(dateIso: string, isCorrect: boolean, answer: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(recordAnswer(read(), dateIso, isCorrect, answer)));
  } catch {
    // 저장이 막힌 환경: 이번 화면에서만 결과를 보여 준다.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
