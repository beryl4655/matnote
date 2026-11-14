"use client";

import Link from "next/link";
import { currentStreak } from "@/lib/quiz";
import { useQuizProgress } from "@/lib/quizProgress";

// 홈의 "오늘 할 것" 한 칸: 하루 한 문제 기술 퀴즈. 필요한 일이 없어도 매일 열어 볼 이유가 된다.
export function QuizCard({ today }: { today: string }) {
  const progress = useQuizProgress();
  const done = progress.lastDate === today;
  const streak = currentStreak(progress, today);
  return (
    <Link href="/quiz/" className="mt-6 flex min-h-20 items-center gap-4 rounded-xl border p-4 active:bg-muted">
      <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-2xl">{done ? "✅" : "🧩"}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{done ? "오늘 퀴즈 완료" : "오늘의 기술 퀴즈"}</span>
        <span className="block text-sm text-muted-foreground">
          {done ? "내일 새 문제가 열려요" : "그림 보고 기술 맞히기 · 10초"}{streak > 0 && ` · 🔥 ${streak}일 연속`}
        </span>
      </span>
      <span className="text-muted-foreground">›</span>
    </Link>
  );
}
