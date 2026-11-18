"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { BELTS } from "@/lib/constants";
import { localIsoDate } from "@/lib/date";
import { elapsedLabel, untilNextBeltLabel } from "@/lib/insights";
import { ADULT_BELTS, BELT_TIPS, type BeltStep } from "@/lib/learn";
import { loadSettings } from "@/lib/settings";
import { TipList } from "@/components/learn/TipList";
import { cn } from "@/lib/utils";

// 내 띠 줄에 붙이는 안내: 승급일이 있으면 경과와 다음 띠 최소 기간(IBJJF)까지 남은 기간.
function MyBeltNote({ step, promotedAt }: { step: BeltStep; promotedAt?: string }) {
  if (!promotedAt) {
    return <Link href="/settings/" className="mt-1 flex min-h-11 items-center text-sm text-emerald-800 dark:text-emerald-300 underline">설정에서 승급일을 넣으면 다음 띠까지 기간을 알려 드려요&nbsp;›</Link>;
  }
  const today = localIsoDate();
  return (
    <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">
      승급 후 {elapsedLabel(promotedAt, today)}
      {step.minMonthsToNext && ` · ${untilNextBeltLabel(promotedAt, today, step.minMonthsToNext)}`}
    </p>
  );
}

export function BeltGuide() {
  const settings = useLiveQuery(loadSettings);
  const myIndex = settings ? BELTS.indexOf(settings.belt) : -1;
  return (
    <div className="space-y-4">
      <ol className="divide-y rounded-lg border">
        {ADULT_BELTS.map((b, i) => (
          <li key={b.belt} className={cn("px-3 py-2", i === myIndex && "bg-emerald-50 dark:bg-emerald-950/60")}>
            <p className="font-semibold">{i + 1}. {b.belt}{i === myIndex && <span className="ml-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">내 띠</span>}</p>
            <p className="text-sm text-muted-foreground">{b.minAge} · 다음 띠까지 {b.minTime}</p>
            {i === myIndex && <MyBeltNote step={b} promotedAt={settings?.promotedAt} />}
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">기간은 IBJJF 최소 기준이에요. 실제 승급은 실력과 관장님 판단으로 정해져요.</p>
      <TipList tips={BELT_TIPS} />
      <a href="https://ibjjf.com/graduation-system" target="_blank" rel="noopener noreferrer" className="-ml-1 flex min-h-11 items-center px-1 text-sm font-medium underline-offset-2 hover:underline">IBJJF 공식 승급 규정 보기 ↗</a>
    </div>
  );
}
