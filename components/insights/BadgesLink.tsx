"use client";

import Link from "next/link";
import { useBadgeProgress } from "@/lib/badgeStats";

// 인사이트 맨 위: 업적 화면으로 가는 한 줄.
export function BadgesLink() {
  const progress = useBadgeProgress();
  if (!progress) return null;
  const earned = progress.filter((p) => p.earned).length;
  return (
    <Link href="/badges/" className="mb-4 flex min-h-12 items-center justify-between rounded-xl border px-4 active:bg-muted">
      <span className="font-medium">🏅 업적</span>
      <span className="text-sm text-muted-foreground">{earned} / {progress.length} ›</span>
    </Link>
  );
}
