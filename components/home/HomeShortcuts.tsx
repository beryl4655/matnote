"use client";

import Link from "next/link";
import { currentStreak } from "@/lib/quiz";
import { useQuizProgress } from "@/lib/quizProgress";

const CARD = "flex min-h-20 flex-col justify-center rounded-xl border px-3 py-2 active:bg-muted";

function Shortcut({ href, icon, title, sub }: { href: string; icon: string; title: string; sub: string }) {
  return (
    <Link href={href} className={CARD}>
      <span className="text-[15px] font-semibold"><span aria-hidden className="max-[359px]:hidden">{icon} </span>{title}</span>
      <span className="text-sm text-muted-foreground">{sub}</span>
    </Link>
  );
}

// 홈 바로가기 4칸: 아래 탭바(홈·기록·배우기·인사이트)에 없는 메뉴 중 자주 쓰는 곳.
// 퀴즈 칸은 예전 "오늘의 기술 퀴즈" 카드를 대신해 오늘 풀었는지·연속 일수를 보여 준다.
export function HomeShortcuts({ today }: { today: string }) {
  const progress = useQuizProgress();
  const done = progress.lastDate === today;
  const streak = currentStreak(progress, today);
  const quizSub = done ? "오늘 완료" : "그림 보고 맞히기";
  return (
    <nav aria-label="바로가기" className="mt-6 grid grid-cols-2 gap-2">
      <Shortcut href="/competitions/" icon="🏆" title="대회 일정" sub="다가오는 대회" />
      <Shortcut href="/quiz/" icon={done ? "✅" : "🧩"} title="오늘의 퀴즈" sub={streak > 0 ? `${quizSub} · 🔥${streak}일` : quizSub} />
      <Shortcut href="/dojos/" icon="📍" title="도장 찾기" sub="내 도장·오픈매트" />
      <Shortcut href="/community/" icon="💬" title="커뮤니티" sub="수련자 모임·정보" />
    </nav>
  );
}
