"use client";

import Link from "next/link";
import type { Settings } from "@/lib/db";
import { DAYS_PER_WEEK, elapsedLabel, goalWeekStreak, shiftDays, weekStart } from "@/lib/insights";
import { BELT_LABELS } from "@/lib/constants";
import { toggleRestWeek } from "@/lib/settings";
import { Card, CardContent } from "@/components/ui/card";
import { BeltWeek } from "@/components/home/BeltWeek";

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

// 진행 막대 대신 띠 그림이 간 날을 보여 주므로 목표는 글로만 알려 준다.
function GoalStatus({ done, goal }: { done: number; goal: number }) {
  return done >= goal
    ? <p className="mt-3 text-sm font-semibold text-emerald-700 dark:text-emerald-400">이번 주 목표 달성! 🎉</p>
    : <p className="mt-3 text-sm text-muted-foreground">목표까지 {goal - done}회 남았어요</p>;
}

// 이번 주 수련한 요일 번호 (월=0 … 일=6)
function weekdayIndex(date: string) {
  return (new Date(Date.parse(date)).getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
}

function Headline({ count }: { count: number }) {
  if (count === 0) return <h2 className="text-lg font-semibold">이번 주는 아직 수련 전이에요</h2>;
  return <h2 className="text-lg font-semibold">이번 주 도장에 <span className="text-4xl font-extrabold leading-none tabular-nums">{count}</span>번 갔어요</h2>;
}

// 홈 첫 카드: 이번 주(월요일부터) 수련 횟수 — 인사이트 "이번 주"와 같은 기준. 목표가 있으면 달성도도. 승급일이 있으면 승급 후 경과·수련 횟수.
// dates(모든 수련 날짜)는 홈이 한 번에 읽어 넘긴다 — 카드가 따로 읽으면 숫자·문구가 나눠 그려져 화면이 튄다.
export function TrainingCard({ settings, today, dates }: { settings: Settings; today: string; dates: string[] }) {
  const goal = settings.weeklyGoal;
  const promotedAt = settings.promotedAt;
  const sincePromotion = promotedAt ? dates.filter((d) => d >= promotedAt).length : 0;
  const thisWeek = weekStart(today);
  const weekDates = dates.filter((d) => d >= thisWeek);
  const count = weekDates.length;
  const trainedDays = new Set(weekDates.map(weekdayIndex));
  const isRest = settings.restWeeks?.includes(thisWeek) ?? false;
  const trainedThisWeek = dates.some((d) => d >= thisWeek);
  // 지켜 줄 연속 기록이 있을 때만 "쉬는 주" 버튼을 보인다 — 막 시작했거나 지난주를 쉰 사람에게 부상 얘기를 꺼내지 않게.
  const lastWeek = shiftDays(thisWeek, -DAYS_PER_WEEK);
  const hasStreakToKeep = dates.length >= REST_PROMPT_MIN_RECORDS
    && (dates.some((d) => d >= lastWeek && d < thisWeek) || (settings.restWeeks?.includes(lastWeek) ?? false));

  return (
    <Card className="mb-4">
      <CardContent>
        <Headline count={count} />
        <p className="mt-1 text-sm text-muted-foreground">
          {/* 처음엔 모두 흰띠로 시작해, 띠가 다른 사람이 바꾸는 곳을 바로 찾게 띠 글자를 설정 링크로 둔다 */}
          <Link href="/settings/" className="-my-3 inline-flex min-h-11 items-center underline-offset-2 active:underline">{BELT_LABELS[settings.belt]}{settings.stripes > 0 && ` ${settings.stripes}그랄`}<span aria-hidden>&nbsp;{promotedAt ? "›" : "· 띠 바꾸기 ›"}</span><span className="sr-only">, 띠 바꾸기</span></Link>
          {promotedAt && ` · 승급 후 ${elapsedLabel(promotedAt, today)} (${sincePromotion}회 수련)`}
        </p>
        <BeltWeek belt={settings.belt} stripes={settings.stripes} week={thisWeek} trainedDays={trainedDays} todayIndex={weekdayIndex(today)} />
        {goal
          ? <GoalStatus done={count} goal={goal} />
          : <Link href="/settings/" className="-ml-1 mt-1 flex min-h-11 w-fit items-center px-1 text-sm text-muted-foreground">주간 목표 정하기&nbsp;›</Link>}
        {goal && <GoalStreak goal={goal} today={today} dates={dates} restWeeks={settings.restWeeks} />}
        {(isRest || hasStreakToKeep) && <RestWeek week={thisWeek} isRest={isRest} trainedThisWeek={trainedThisWeek} />}
      </CardContent>
    </Card>
  );
}
