"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { type Settings, db } from "@/lib/db";
import { elapsedLabel, goalWeekStreak, shiftDays, weekStart } from "@/lib/insights";
import { BELT_LABELS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const RECENT_DAYS = 7;

// 목표를 채운 주가 이어지면 동기 부여용으로 보여 준다.
function GoalStreak({ goal, today }: { goal: number; today: string }) {
  const dates = useLiveQuery(() => db.sessions.orderBy("date").keys() as Promise<string[]>);
  const streak = dates ? goalWeekStreak(dates, today, goal) : 0;
  if (streak === 0) return null;
  return <p className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">🔥 목표 달성 {streak}주 연속</p>;
}

function GoalProgress({ done, goal }: { done: number; goal: number }) {
  const percent = Math.min(100, Math.round((done / goal) * 100));
  return (
    <div className="mt-2">
      <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="이번 주 목표 달성도">
        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{done >= goal ? "이번 주 목표 달성! 🎉" : `목표까지 ${goal - done}회 남았어요`}</p>
    </div>
  );
}

// 홈 첫 카드: 주간 목표가 있으면 이번 주(월요일부터) 달성도, 없으면 최근 7일 횟수. 승급일이 있으면 승급 후 경과·수련 횟수.
export function TrainingCard({ settings, today }: { settings: Settings; today: string }) {
  const goal = settings.weeklyGoal;
  const from = goal ? weekStart(today) : shiftDays(today, -(RECENT_DAYS - 1));
  const count = useLiveQuery(() => db.sessions.where("date").aboveOrEqual(from).count(), [from]);
  const promotedAt = settings.promotedAt;
  const sincePromotion = useLiveQuery(() => (promotedAt ? db.sessions.where("date").aboveOrEqual(promotedAt).count() : 0), [promotedAt]);

  return (
    <Card className="mb-4">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{goal ? "이번 주 수련" : `최근 ${RECENT_DAYS}일 수련`}</CardTitle>
        {!goal && <Link href="/settings/" className="-my-2 flex min-h-10 items-center text-sm text-muted-foreground">목표 정하기 ›</Link>}
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold">{count ?? "-"}{goal ? <span className="text-xl text-muted-foreground"> / {goal}회</span> : "회"}</p>
        {goal && count !== undefined && <GoalProgress done={count} goal={goal} />}
        {goal && <GoalStreak goal={goal} today={today} />}
        <p className="mt-2 text-sm text-muted-foreground">
          {BELT_LABELS[settings.belt]} 벨트 · {settings.stripes}그랄
          {promotedAt && ` · 승급 후 ${elapsedLabel(promotedAt, today)} (그 뒤 ${sincePromotion ?? 0}회 수련)`}
        </p>
      </CardContent>
    </Card>
  );
}
