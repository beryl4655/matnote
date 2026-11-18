"use client";

import Link from "next/link";
import { useBadgeProgress } from "@/lib/badgeStats";

// 인사이트 맨 위: 업적 화면으로 가는 한 줄.
export function BadgesLink() {
  const progress = useBadgeProgress();
  if (!progress) return <div aria-hidden className="mb-4 min-h-12" />; // 같은 높이 빈칸: 늦게 나타나며 아래 카드를 밀지 않게
  const earned = progress.filter((p) => p.earned).length;
  return (
    <Link href="/badges/" className="mb-4 flex min-h-12 items-center justify-between rounded-xl border px-4 active:bg-muted">
      <span className="font-medium">🏅 업적</span>
      <span className="text-sm text-muted-foreground">{earned} / {progress.length}&nbsp;›</span>
    </Link>
  );
}
