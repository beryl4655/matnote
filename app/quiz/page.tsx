"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { localIsoDate } from "@/lib/date";
import { currentStreak, dailyQuiz } from "@/lib/quiz";
import { saveQuizAnswer, useQuizProgress } from "@/lib/quizProgress";
import { loadSettings } from "@/lib/settings";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const IMAGE_WIDTH = 960;
const IMAGE_HEIGHT = 640;

// picked: null = 아직 안 풂, "" = 오늘 이미 풀었지만 고른 보기는 모름(다시 열었을 때) → 정답만 표시.
function choiceClass(name: string, answer: string, picked: string | null) {
  if (picked === null) return "border active:bg-muted";
  if (name === answer) return "border-2 border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200";
  if (name === picked) return "border-2 border-destructive/60 text-destructive";
  return "border opacity-60";
}

function Result({ correct, answer, streak }: { correct: boolean; answer: string; streak: number }) {
  return (
    <div className="mt-5 space-y-3 text-center">
      <p className="text-xl font-bold">{correct ? "정답이에요! 🎉" : `정답은 "${answer}"`}</p>
      <p className="text-sm text-muted-foreground">🔥 {streak}일 연속 · 내일 새 문제가 열려요</p>
      <Button asChild size="lg" className="w-full"><Link href={techniqueHref(answer)}>{answer} 배우러 가기</Link></Button>
    </div>
  );
}

// 오늘의 기술 퀴즈: 그림을 보고 기술 이름을 고른다. 하루 한 문제.
export default function QuizPage() {
  const today = localIsoDate();
  const settings = useLiveQuery(loadSettings);
  const progress = useQuizProgress();
  const [picked, setPicked] = useState<string | null>(null);
  if (settings === undefined) return null;
  const quiz = dailyQuiz(TECHNIQUE_INDEX, today, settings?.belt ?? "white");
  if (!quiz) return <PageShell title="오늘의 퀴즈"><p className="text-muted-foreground">문제를 준비하지 못했어요.</p></PageShell>;
  // 오늘 푼 문제가 지금 문제와 같을 때만 "푼 상태"로 본다 (푼 뒤 벨트를 바꾸면 문제가 달라질 수 있음).
  const doneToday = progress.lastDate === today && (!progress.lastAnswer || progress.lastAnswer === quiz.answer.nameKo);
  const shown = picked ?? (doneToday ? (progress.lastCorrect ? quiz.answer.nameKo : "") : null);

  function choose(name: string) {
    if (shown !== null) return;
    setPicked(name);
    saveQuizAnswer(today, name === quiz!.answer.nameKo, quiz!.answer.nameKo);
  }

  return (
    <PageShell title="오늘의 기술 퀴즈">
      <Image src={`/techniques/${quiz.answer.image}.webp`} alt="퀴즈 그림: 파란 도복이 기술을 거는 장면" width={IMAGE_WIDTH} height={IMAGE_HEIGHT} priority className="h-auto w-full rounded-xl border bg-white" />
      <p className="mt-4 mb-3 text-lg font-semibold">그림 속 파란 도복이 하는 기술은?</p>
      <div className="grid gap-2">
        {quiz.choices.map((c) => (
          <button key={c.nameKo} type="button" disabled={shown !== null} onClick={() => choose(c.nameKo)}
            className={cn("min-h-14 rounded-xl px-4 text-left text-base font-medium transition-colors", choiceClass(c.nameKo, quiz.answer.nameKo, shown))}>
            {c.nameKo}
          </button>
        ))}
      </div>
      {shown !== null && <Result correct={picked ? picked === quiz.answer.nameKo : progress.lastCorrect ?? false} answer={quiz.answer.nameKo} streak={currentStreak(progress, today)} />}
      <div className="pb-6" />
    </PageShell>
  );
}
