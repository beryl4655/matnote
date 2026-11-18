"use client";

import Link from "next/link";
import type { Settings } from "@/lib/db";
import { DAYS_PER_WEEK, elapsedLabel, goalWeekStreak, shiftDays, weekStart } from "@/lib/insights";
import { BELT_LABELS } from "@/lib/constants";
import { toggleRestWeek } from "@/lib/settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const RECENT_DAYS = 7;
const REST_PROMPT_MIN_RECORDS = 3;

// 목표를 채운 주가 이어지면 동기 부여용으로 보여 준다.
function GoalStreak({ goal, today, dates, restWeeks }: { goal: number; today: string; dates: string[]; restWeeks?: string[] }) {
  const streak = goalWeekStreak(dates, today, goal, restWeeks);
  if (streak === 0) return null;
  return <p className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">🔥 목표 달성 {streak}주 연속</p>;
}

// 부상·휴식으로 이번 주를 쉬면 "쉬는 주"로 표시해 연속 기록이 끊기지 않게 한다. 이번 주에 아직 수련 기록이 없을 때만 보인다.
function RestWeek({ week, isRest, trainedThisWeek }: { week: string; isRest: boolean; trainedThisWeek: boolean }) {
  // 쉬는 주로 표시했어도 그 주에 수련 기록이 생기면 수련한 주로 센다 — 화면도 "쉬는 주" 안내를 내린다 (계산과 표시가 어긋나지 않게).
  if (trainedThisWeek) return null;
  if (isRest) {
    return (
      <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-1 text-sm">
        <span>🩹 이번 주는 쉬는 주예요. 연속 기록은 끊기지 않아요.</span>
        <button type="button" onClick={() => toggleRestWeek(week)} className="flex min-h-11 shrink-0 items-center px-1 text-muted-foreground underline-offset-2 hover:underline">취소</button>
      </div>
    );
  }
  return (
    <button type="button" onClick={() => toggleRestWeek(week)} className="-ml-1 mt-2 flex min-h-11 items-center px-1 text-sm text-muted-foreground underline-offset-2 hover:underline">
      다쳤거나 쉬는 주인가요? 쉬는 주로 표시하기
    </button>
  );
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
// dates(모든 수련 날짜)는 홈이 한 번에 읽어 넘긴다 — 카드가 따로 읽으면 숫자·문구가 나눠 그려져 화면이 튄다.
export function TrainingCard({ settings, today, dates }: { settings: Settings; today: string; dates: string[] }) {
  const goal = settings.weeklyGoal;
  const from = goal ? weekStart(today) : shiftDays(today, -(RECENT_DAYS - 1));
  const count = dates.filter((d) => d >= from).length;
  const promotedAt = settings.promotedAt;
  const sincePromotion = promotedAt ? dates.filter((d) => d >= promotedAt).length : 0;
  const thisWeek = weekStart(today);
  const isRest = settings.restWeeks?.includes(thisWeek) ?? false;
  const trainedThisWeek = dates.some((d) => d >= thisWeek);
  // 지켜 줄 연속 기록이 있을 때만 "쉬는 주" 버튼을 보인다 — 막 시작했거나 지난주를 쉰 사람에게 부상 얘기를 꺼내지 않게.
  const lastWeek = shiftDays(thisWeek, -DAYS_PER_WEEK);
  const hasStreakToKeep = dates.length >= REST_PROMPT_MIN_RECORDS
    && (dates.some((d) => d >= lastWeek && d < thisWeek) || (settings.restWeeks?.includes(lastWeek) ?? false));

  return (
    <Card className="mb-4">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{goal ? "이번 주 수련" : `최근 ${RECENT_DAYS}일 수련`}</CardTitle>
        {!goal && <Link href="/settings/" className="-my-2 flex min-h-11 items-center text-sm text-muted-foreground">목표 정하기&nbsp;›</Link>}
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold">{count}{goal ? <span className="text-xl text-muted-foreground"> / {goal}회</span> : "회"}</p>
        {goal && <GoalProgress done={count} goal={goal} />}
        {goal && <GoalStreak goal={goal} today={today} dates={dates} restWeeks={settings.restWeeks} />}
        {(isRest || hasStreakToKeep) && <RestWeek week={thisWeek} isRest={isRest} trainedThisWeek={trainedThisWeek} />}
        <p className="mt-2 text-sm text-muted-foreground">
          {BELT_LABELS[settings.belt]} 벨트{settings.stripes > 0 && ` · ${settings.stripes}그랄`}
          {promotedAt && ` · 승급 후 ${elapsedLabel(promotedAt, today)} (그 뒤 ${sincePromotion}회 수련)`}
        </p>
      </CardContent>
    </Card>
  );
}
