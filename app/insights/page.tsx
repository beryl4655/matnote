"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import {
  MIN_SPARRING_FOR_PATTERN, PATTERN_WINDOW_DAYS, TOP_TECHNIQUE_LIMIT,
  formatMinutes, shiftDays, summarize, topTechniques, trainingWeekStreak, weekStart,
} from "@/lib/insights";
import { PageShell } from "@/components/PageShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function useInsightData(today: string) {
  const thisWeek = weekStart(today);
  const thisMonth = `${today.slice(0, 7)}-01`;
  const patternFrom = shiftDays(today, -(PATTERN_WINDOW_DAYS - 1));
  const statsFrom = thisWeek < thisMonth ? thisWeek : thisMonth;
  return {
    thisWeek, thisMonth,
    sessions: useLiveQuery(() => db.sessions.where("date").aboveOrEqual(statsFrom).toArray(), [statsFrom]),
    allDates: useLiveQuery(() => db.sessions.orderBy("date").keys() as Promise<string[]>),
    events: useLiveQuery(() => db.sparringEvents.where("date").aboveOrEqual(patternFrom).toArray(), [patternFrom]),
    techniques: useLiveQuery(() => db.techniques.toArray()),
  };
}

function StatCard({ title, value, sub }: { title: string; value: string; sub?: string }) {
  return (
    <Card className="gap-1 py-4">
      <CardHeader className="px-4"><CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle></CardHeader>
      <CardContent className="px-4">
        <p className="text-2xl font-bold">{value}</p>
        {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function RankList({ title, items, names }: { title: string; items: { techniqueId: number; count: number }[]; names: Map<number, string> }) {
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-medium">{title}</h2>
      {items.length === 0 && <p className="text-sm text-muted-foreground">아직 없음</p>}
      <ol className="space-y-1">
        {items.map((item, i) => (
          <li key={item.techniqueId} className="flex justify-between rounded-md bg-muted px-3 py-2 text-sm">
            <span>{i + 1}. {names.get(item.techniqueId) ?? "삭제된 기술"}</span>
            <span className="font-medium">{item.count}회</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PatternSection({ events, names }: { events: Parameters<typeof topTechniques>[0]; names: Map<number, string> }) {
  if (events.length < MIN_SPARRING_FOR_PATTERN) {
    return (
      <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
        최근 {PATTERN_WINDOW_DAYS}일 스파링 기록이 {events.length}건입니다. {MIN_SPARRING_FOR_PATTERN}건 이상 쌓이면 자주 성공·허용한 기술을 보여 드립니다.
      </p>
    );
  }
  return (
    <div className="space-y-4">
      <RankList title={`자주 성공한 기술 Top ${TOP_TECHNIQUE_LIMIT}`} items={topTechniques(events, "tapped")} names={names} />
      <RankList title={`자주 허용한 기술 Top ${TOP_TECHNIQUE_LIMIT}`} items={topTechniques(events, "got_tapped")} names={names} />
    </div>
  );
}

export default function InsightsPage() {
  const today = localIsoDate();
  const { thisWeek, thisMonth, sessions, allDates, events, techniques } = useInsightData(today);
  if (!sessions || !allDates || !events || !techniques) return <PageShell title="인사이트"><p className="text-muted-foreground">불러오는 중…</p></PageShell>;

  const week = summarize(sessions, thisWeek);
  const month = summarize(sessions, thisMonth);
  const names = new Map(techniques.map((t) => [t.id!, t.nameKo]));

  return (
    <PageShell title="인사이트">
      <div className="mb-6 grid grid-cols-2 gap-2">
        <StatCard title="이번 주" value={`${week.count}회`} sub={formatMinutes(week.minutes)} />
        <StatCard title="이번 달" value={`${month.count}회`} sub={formatMinutes(month.minutes)} />
        <div className="col-span-2"><StatCard title="연속 수련" value={`${trainingWeekStreak(allDates, today)}주`} sub="주 1회 이상 수련한 주가 이어진 기간" /></div>
      </div>
      <h2 className="mb-3 font-bold">최근 {PATTERN_WINDOW_DAYS}일 스파링 패턴</h2>
      <PatternSection events={events} names={names} />
    </PageShell>
  );
}
