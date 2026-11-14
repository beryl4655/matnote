// 오늘의 기술 퀴즈: 날짜만으로 문제를 정해 하루 동안 같은 문제가 나오고 다음 날 바뀐다 (서버·기록 없이).
// 런타임 import 없이 순수 함수만 둔다 (node로 quiz.check.ts 실행).
const MS_PER_DAY = 86_400_000;
const CHOICE_COUNT = 4;
const LEVELS_FOR_BELT: Record<string, string[]> = { white: ["흰띠"], blue: ["흰띠", "파란띠"] };

export interface QuizEntry { nameKo: string; position: string; level: string; image?: string }
export interface Quiz<T extends QuizEntry> { answer: T; choices: T[] }

// 날짜 문자열 → 같은 날엔 늘 같은 난수열 (mulberry32).
function seeded(dateIso: string) {
  let h = 2166136261;
  for (const ch of dateIso) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 정답은 그림이 있는 기술 중 내 벨트 수준에서, 보기는 헷갈리도록 같은 포지션 기술을 먼저 고른다.
export function dailyQuiz<T extends QuizEntry>(entries: T[], dateIso: string, belt: string): Quiz<T> | undefined {
  const levels = LEVELS_FOR_BELT[belt];
  const pool = entries.filter((e) => e.image && (!levels || levels.includes(e.level)));
  if (pool.length === 0) return undefined;
  const rand = seeded(dateIso);
  const answer = pool[Math.floor(rand() * pool.length)];
  const others = entries.filter((e) => e.nameKo !== answer.nameKo);
  const near = shuffle(others.filter((e) => e.position === answer.position), rand);
  const far = shuffle(others.filter((e) => e.position !== answer.position), rand);
  const distractors = [...near, ...far].slice(0, CHOICE_COUNT - 1);
  return { answer, choices: shuffle([answer, ...distractors], rand) };
}

export interface QuizProgress { lastDate?: string; lastCorrect?: boolean; lastAnswer?: string; streak: number; best: number; played: number; correct: number }
export const EMPTY_PROGRESS: QuizProgress = { streak: 0, best: 0, played: 0, correct: 0 };

const prevDay = (iso: string) => new Date(Date.parse(iso) - MS_PER_DAY).toISOString().slice(0, 10);

// 하루 한 번만 기록한다. 어제도 풀었으면 연속 일수가 늘고, 하루라도 건너뛰면 1부터 다시 센다(맞혔는지와 무관하게 '푼 날' 기준).
// answer: 그날 문제의 정답 기술 이름 (나중에 다시 열었을 때 같은 문제인지 확인용).
export function recordAnswer(p: QuizProgress, dateIso: string, isCorrect: boolean, answer?: string): QuizProgress {
  if (p.lastDate === dateIso) return p;
  const streak = p.lastDate === prevDay(dateIso) ? p.streak + 1 : 1;
  return { lastDate: dateIso, lastCorrect: isCorrect, lastAnswer: answer, streak, best: Math.max(p.best, streak), played: p.played + 1, correct: p.correct + (isCorrect ? 1 : 0) };
}

// 오늘 화면에 보여 줄 연속 일수: 어제나 오늘 풀었으면 이어지는 중, 그 전이면 끊김(0).
export function currentStreak(p: QuizProgress, todayIso: string) {
  return p.lastDate === todayIso || p.lastDate === prevDay(todayIso) ? p.streak : 0;
}
