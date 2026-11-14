"use client";

import Link from "next/link";
import { newBadges } from "@/lib/badges";
import { type RecordStats, useProgressFrom, useSeenBadges } from "@/lib/badgeStats";

// 새로 받은 배지가 있으면 홈에서 한 줄로 축하한다 (업적 화면을 보면 사라짐).
export function NewBadge({ stats }: { stats: RecordStats }) {
  const progress = useProgressFrom(stats);
  const seen = useSeenBadges();
  if (!progress) return null;
  const fresh = newBadges(progress, seen);
  if (fresh.length === 0) return null;
  return (
    <Link href="/badges/" className="mb-4 flex min-h-12 items-center gap-3 rounded-xl bg-emerald-50 px-3 text-sm font-medium text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
      <span aria-hidden className="text-xl">{fresh[0].icon}</span>
      <span className="flex-1">새 업적: {fresh[0].title}{fresh.length > 1 && ` 외 ${fresh.length - 1}개`}!</span>
      <span aria-hidden>›</span>
    </Link>
  );
}
