"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { localIsoDate } from "@/lib/date";
import {
  MIN_SPARRING_FOR_PATTERN, PATTERN_WINDOW_DAYS,
  formatMinutes, resultsByBelt, shiftDays, typeBreakdown, summarize, topPracticed, topTechniques, trainingWeekStreak, weekStart,
} from "@/lib/insights";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { BELT_LABELS, SESSION_TYPE_LABELS } from "@/lib/constants";
import { PageShell } from "@/components/PageShell";
import { MonthlyChart } from "@/components/insights/MonthlyChart";
import { BadgesLink } from "@/components/insights/BadgesLink";
import { FitSection } from "@/components/insights/FitSection";
import { ReviewCard } from "@/components/home/ReviewCard";
import { ReviewChips } from "@/components/learn/ReviewChips";
import { loadSettings } from "@/lib/settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SegmentTabs, useActiveTab } from "@/components/SegmentTabs";

const TABS = [
  { key: "summary", label: "요약" },
  { key: "techniques", label: "기술" },
  { key: "sparring", label: "스파링" },
] as const;

const GUIDE_NAMES = new Set(TECHNIQUE_INDEX.map((t) => t.nameKo));
type Ranked = { techniqueId: number; count: number }[];

function useInsightData(today: string) {
  const thisWeek = weekStart(today);
  const thisMonth = `${today.slice(0, 7)}-01`;
  const patternFrom = shiftDays(today, -(PATTERN_WINDOW_DAYS - 1));
  const from = [thisWeek, thisMonth, patternFrom].sort()[0];
  return {
    thisWeek, thisMonth, patternFrom,
    sessions: useLiveQuery(() => db.sessions.where("date").aboveOrEqual(from).toArray(), [from]),
    allDates: useLiveQuery(() => db.sessions.orderBy("date").keys() as Promise<string[]>),
    // 쉬는 주(부상·휴식)는 연속 수련을 끊지 않는다
    restWeeks: useLiveQuery(async () => (await loadSettings())?.restWeeks ?? []),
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

// 교본이 있는 기술은 눌러서 바로 배우기로 간다 (당한 기술 → 막는 법 복습).
function RankRow({ rank, name, count }: { rank: number; name: string; count: number }) {
  const body = (
    <>
      <span>{rank}. {name}{GUIDE_NAMES.has(name) && <span className="text-muted-foreground">&nbsp;›</span>}</span>
      <span className="font-medium">{count}회</span>
    </>
  );
  const cls = "flex min-h-11 items-center justify-between rounded-md bg-muted px-3 text-sm";
  return GUIDE_NAMES.has(name)
    ? <Link href={techniqueHref(name)} className={`${cls} active:opacity-70`}>{body}</Link>
    : <div className={cls}>{body}</div>;
}

function RankList({ title, hint, items, names, empty = "아직 없음" }: { title: string; hint?: string; items: Ranked; names: Map<number, string>; empty?: string }) {
  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      {items.length === 0 && <p className="text-sm text-muted-foreground">{empty}</p>}
      <ol className="space-y-1">
        {items.map((item) => ( // 같은 횟수는 같은 순위 (모두 1회면 모두 1위)
          <li key={item.techniqueId}><RankRow rank={items.findIndex((x) => x.count === item.count) + 1} name={names.get(item.techniqueId) ?? "삭제된 기술"} count={item.count} /></li>
        ))}
      </ol>
    </section>
  );
}

// 최근 30일 수련 유형별 횟수·시간.
function TypeBreakdown({ sessions }: { sessions: Parameters<typeof typeBreakdown>[0] }) {
  const rows = typeBreakdown(sessions);
  if (rows.length === 0) return null;
  return (
    <section className="mb-6 space-y-2">
      <h2 className="text-sm font-semibold">최근 {PATTERN_WINDOW_DAYS}일 수련 유형</h2>
      <div className="grid grid-cols-3 gap-2">
        {rows.map((r) => (
          <div key={r.type} className="rounded-md bg-muted px-3 py-2 text-center">
            <p className="text-xs text-muted-foreground">{SESSION_TYPE_LABELS[r.type]}</p>
            <p className="font-semibold">{r.count}회</p>
            <p className="text-xs text-muted-foreground">{formatMinutes(r.minutes)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// 상대 벨트별 성적: 숫자로 적고, 성공 비율 막대를 곁들인다.
function BeltResults({ events }: { events: Parameters<typeof resultsByBelt>[0] }) {
  const rows = resultsByBelt(events);
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold">상대 벨트별 결과</h2>
      <ul className="space-y-1">
        {rows.map((r) => (
          <li key={r.belt} className="rounded-md bg-muted px-3 py-2 text-sm">
            <div className="flex justify-between"><span>{BELT_LABELS[r.belt]}</span><span>성공 <b>{r.won}</b> · 당함 <b>{r.lost}</b></span></div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
              <div className="h-full rounded-full bg-emerald-600" style={{ width: `${Math.round((r.won / (r.won + r.lost)) * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PatternSection({ events, names }: { events: Parameters<typeof topTechniques>[0]; names: Map<number, string> }) {
  if (events.length < MIN_SPARRING_FOR_PATTERN) {
    return (
      <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
        최근 {PATTERN_WINDOW_DAYS}일 스파링 기록이 {events.length}건이에요. {MIN_SPARRING_FOR_PATTERN}건 이상 쌓이면 자주 성공하고 당한 기술을 보여 드려요.
      </p>
    );
  }
  const won = events.filter((e) => e.result === "tapped").length;
  return (
    <div className="space-y-4">
      <p className="text-sm">성공 <b>{won}회</b> · 당함 <b>{events.length - won}회</b></p>
      <BeltResults events={events} />
      <RankList title="자주 성공한 기술" items={topTechniques(events, "tapped")} names={names} />
      <RankList title="자주 당한 기술" hint="눌러서 막는 법을 복습해요" items={topTechniques(events, "got_tapped")} names={names} />
    </div>
  );
}

function ReviewSection({ today }: { today: string }) {
  const settings = useLiveQuery(loadSettings);
  return <ReviewCard favorites={settings?.favoriteTechniques ?? []} today={today} />;
}

type InsightData = NonNullable<ReturnType<typeof useInsightData>["sessions"]>;

// 요약 탭: 업적 · 이번 주/달/연속 · 6개월 그래프 · 수련 유형
function SummaryTab({ today, sessions, allDates, restWeeks, thisWeek, thisMonth, patternFrom }: { today: string; sessions: InsightData; allDates: string[]; restWeeks: string[]; thisWeek: string; thisMonth: string; patternFrom: string }) {
  const week = summarize(sessions, thisWeek);
  const month = summarize(sessions, thisMonth);
  return (
    <>
      <BadgesLink />
      <div className="mb-6 grid grid-cols-2 gap-2">
        <StatCard title="이번 주" value={`${week.count}회`} sub={formatMinutes(week.minutes)} />
        <StatCard title="이번 달" value={`${month.count}회`} sub={formatMinutes(month.minutes)} />
        <div className="col-span-2"><StatCard title="연속 수련" value={`${trainingWeekStreak(allDates, today, restWeeks)}주`} sub="주 1회 이상 수련한 주가 이어진 기간" /></div>
      </div>
      <MonthlyChart dates={allDates} today={today} />
      <TypeBreakdown sessions={sessions.filter((s) => s.date >= patternFrom)} />
      <Link href="/share/" className="flex min-h-12 items-center justify-between rounded-xl border px-4 active:bg-muted">
        <span className="font-medium">📤 이번 달 기록 공유하기</span>
        <span className="text-muted-foreground">›</span>
      </Link>
    </>
  );
}

const RECENT_REVIEW_DAYS = 7;
const RECENT_REVIEW_LIMIT = 6;

// 기술 탭 맨 위: 최근 7일 체크한 기술을 다시 보게 한다 ("배운 걸 금방 잊는다"는 수련생 불편 1순위에 대한 답).
function RecentReview({ names }: { names: string[] }) {
  if (names.length === 0) return null;
  return (
    <section className="mb-6 space-y-2">
      <h2 className="font-bold">최근 {RECENT_REVIEW_DAYS}일 배운 기술 다시 보기</h2>
      <p className="text-sm text-muted-foreground">눌러서 설명과 내 메모를 다시 읽어 보세요.</p>
      <ReviewChips names={names} />
    </section>
  );
}

function InsightsContent() {
  const today = localIsoDate();
  const tab = useActiveTab(TABS);
  const { thisWeek, thisMonth, patternFrom, sessions, allDates, events, techniques, restWeeks } = useInsightData(today);
  const ready = sessions && allDates && events && techniques && restWeeks;
  const names = new Map((techniques ?? []).map((t) => [t.id!, t.nameKo]));

  return (
    <PageShell title="인사이트">
      <SegmentTabs tabs={TABS} active={tab} basePath="/insights/" />
      {!ready && <p className="loading-delayed text-muted-foreground">불러오는 중…</p>}
      {ready && allDates.length === 0 && (
        <div className="mb-6 rounded-xl border p-4">
          <p className="font-medium">아직 기록이 없어요</p>
          <p className="mt-1 text-sm text-muted-foreground">수련을 기록하면 주간 횟수, 많이 한 기술, 스파링 결과를 여기서 모아 보여 드려요.</p>
          <Button asChild size="lg" className="mt-3 w-full"><Link href="/record/">+ 첫 기록 남기기</Link></Button>
        </div>
      )}
      {ready && tab === "summary" && <SummaryTab today={today} sessions={sessions} allDates={allDates} restWeeks={restWeeks} thisWeek={thisWeek} thisMonth={thisMonth} patternFrom={patternFrom} />}
      {ready && tab === "techniques" && (
        <>
          <RecentReview names={topPracticed(sessions.filter((s) => s.date >= shiftDays(today, -(RECENT_REVIEW_DAYS - 1))), RECENT_REVIEW_LIMIT).flatMap((t) => names.get(t.techniqueId) ?? [])} />
          <RankList title={`최근 ${PATTERN_WINDOW_DAYS}일 많이 연습한 기술`} items={topPracticed(sessions.filter((s) => s.date >= patternFrom))} names={names} empty="수련 기록에 기술을 체크하면 여기에 모여요." />
          {/* 따로 읽는 카드라 맨 아래에 둔다 — 늦게 나타나도 위 목록을 밀지 않는다. */}
          <ReviewSection today={today} />
          <FitSection />
        </>
      )}
      {ready && tab === "sparring" && (
        <>
          <h2 className="mb-3 font-bold">최근 {PATTERN_WINDOW_DAYS}일 스파링</h2>
          <PatternSection events={events} names={names} />
        </>
      )}
      <div className="pb-6" />
    </PageShell>
  );
}

export default function InsightsPage() {
  return <Suspense><InsightsContent /></Suspense>;
}
