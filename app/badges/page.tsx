"use client";

import { useEffect } from "react";
import { useBadgeProgress, markBadgesSeen } from "@/lib/badgeStats";
import type { BadgeProgress } from "@/lib/badges";
import { PageShell } from "@/components/PageShell";
import { cn } from "@/lib/utils";

function BadgeTile({ p }: { p: BadgeProgress }) {
  return (
    <li className={cn("flex flex-col items-center rounded-xl border p-3 text-center", p.earned ? "bg-background" : "bg-muted/50")}>
      <span aria-hidden className={cn("text-4xl", !p.earned && "opacity-30 grayscale")}>{p.badge.icon}</span>
      <span className={cn("mt-2 text-sm font-semibold", !p.earned && "text-muted-foreground")}>{p.badge.title}</span>
      <span className={cn("mt-0.5 text-xs", p.earned ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground")}>
        {p.earned ? "달성!" : `앞으로 ${p.left}${p.badge.unit}`}
      </span>
    </li>
  );
}

// 업적: 받은 배지는 색으로, 남은 배지는 회색과 '앞으로 N회'로 보여 준다. 이 화면을 보면 새 배지 축하가 사라진다.
export default function BadgesPage() {
  const progress = useBadgeProgress();
  const earnedIds = progress?.filter((p) => p.earned).map((p) => p.badge.id).join(",");
  useEffect(() => {
    if (earnedIds) markBadgesSeen(earnedIds.split(","));
  }, [earnedIds]);

  if (!progress) return <PageShell title="업적"><p className="loading-delayed text-muted-foreground">불러오는 중…</p></PageShell>;
  const earned = progress.filter((p) => p.earned).length;
  const sorted = [...progress].sort((a, b) => Number(b.earned) - Number(a.earned));
  return (
    <PageShell title="업적">
      <p className="mb-2 text-sm text-muted-foreground"><b className="text-2xl text-foreground">{earned}</b> / {progress.length}개 달성</p>
      <div className="mb-5 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={earned} aria-valuemin={0} aria-valuemax={progress.length} aria-label="업적 달성">
        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${(earned / progress.length) * 100}%` }} />
      </div>
      <ul className="grid grid-cols-2 gap-2 pb-6">{sorted.map((p) => <BadgeTile key={p.badge.id} p={p} />)}</ul>
    </PageShell>
  );
}
