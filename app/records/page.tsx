"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type SparringEvent, type TrainingSession } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import { matchesText } from "@/lib/hangul";
import { readHash, writeHash } from "@/lib/hashState";
import { formatMinutes } from "@/lib/insights";
import { deleteRecord } from "@/lib/recordStore";
import { PageShell } from "@/components/PageShell";
import { MonthCalendar } from "@/components/records/MonthCalendar";
import { RecordCard } from "@/components/records/RecordCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { showToast } from "@/components/Toast";

function shiftMonth(month: string, delta: number) {
  const [year, monthNo] = month.split("-").map(Number);
  return localIsoDate(new Date(year, monthNo - 1 + delta, 1)).slice(0, 7);
}

// 아직 읽는 중이면 undefined — 화면을 반쯤 그렸다가 채우면 번쩍여서, 다 읽은 뒤 한 번에 그린다.
function useTechniqueNames() {
  const techniques = useLiveQuery(() => db.techniques.toArray());
  return techniques && new Map(techniques.map((t) => [t.id!, t.nameKo]));
}

// 날짜는 YYYY-MM-DD 문자열이라 "-31"을 상한으로 두면 30일·28일 달도 문자열 비교로 정확히 걸린다.
// 기록과 스파링을 한 번에 읽는다 (따로 읽으면 빈 달력이 먼저 보였다가 기록이 늦게 채워져 번쩍인다).
function useMonthRecords(month: string) {
  const [from, to] = [`${month}-01`, `${month}-31`];
  const data = useLiveQuery(async () => {
    const [sessions, events] = await Promise.all([
      db.sessions.where("date").between(from, to, true, true).reverse().sortBy("date"),
      db.sparringEvents.where("date").between(from, to, true, true).toArray(),
    ]);
    return { month, sessions, events };
  }, [month]);
  return { sessions: data?.sessions, events: data?.events ?? [], ready: data !== undefined, shownMonth: data?.month ?? month };
}

// 검색은 달과 상관없이 전체 기록에서 메모·기술 이름으로 찾는다 (초성 검색 포함).
function useSearchResults(query: string, names: Map<number, string>) {
  const active = query.trim().length > 0;
  const all = useLiveQuery(() => (active ? db.sessions.orderBy("date").reverse().toArray() : []), [active]);
  const events = useLiveQuery(() => (active ? db.sparringEvents.toArray() : []), [active]) ?? [];
  const hit = (s: TrainingSession) => matchesText(s.note ?? "", query) || s.techniqueIds.some((id) => matchesText(names.get(id) ?? "", query));
  return { sessions: all?.filter(hit), events };
}

async function confirmAndDelete(id: number) {
  if (!window.confirm("이 기록을 삭제할까요? 스파링 기록도 함께 지워지며 되돌릴 수 없어요.")) return;
  await deleteRecord(id);
  showToast("기록을 지웠어요");
}

function RecordList({ sessions, events, names, empty }: { sessions?: TrainingSession[]; events: SparringEvent[]; names: Map<number, string>; empty: React.ReactNode }) {
  return (
    <div className="mt-4 space-y-3">
      {sessions && sessions.length === 0 && <div className="text-sm text-muted-foreground">{empty}</div>}
      {sessions?.map((s) => (
        <RecordCard key={s.id} session={s} techniqueNames={names}
          events={events.filter((e) => e.sessionId === s.id)} onDelete={confirmAndDelete} />
      ))}
    </div>
  );
}

function MonthView({ names }: { names: Map<number, string> }) {
  const thisMonth = localIsoDate().slice(0, 7);
  // 뒤로 와도 보던 달이 그대로 열리게 주소 # 뒤에 둔다 (이번 달이면 비운다)
  const [month, setMonth] = useState(() => (/^\d{4}-\d{2}$/.test(readHash("month")) ? readHash("month") : thisMonth));
  useEffect(() => writeHash({ month: month === thisMonth ? "" : month }), [month, thisMonth]);
  // 홈 띠의 요일 칸에서 오면 #date= 로 그날을 골라 둔 채 연다
  const [picked, setSelectedDate] = useState<string | null>(() => (/^\d{4}-\d{2}-\d{2}$/.test(readHash("date")) ? readHash("date") : null));
  useEffect(() => writeHash({ date: picked ?? "" }), [picked]);
  const { sessions, events, ready, shownMonth } = useMonthRecords(month);
  // 고른 날의 마지막 기록을 지우면 선택을 풀어 준다 (안 그러면 "기록 없음"만 보이고 그 칸은 눌리지 않는다).
  const selectedDate = picked && sessions?.some((s) => s.date === picked) ? picked : null;
  const visible = sessions?.filter((s) => !selectedDate || s.date === selectedDate);

  function changeMonth(delta: number) {
    setMonth(shiftMonth(month, delta));
    setSelectedDate(null);
  }

  if (!ready) return <div className="min-h-screen" role="status" data-loading><span className="sr-only">불러오는 중</span></div>;

  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <Button variant="ghost" size="sm" className="min-w-11" aria-label="이전 달" onClick={() => changeMonth(-1)}>‹</Button>
        <span className="text-center">
          <span className="block font-medium">{shownMonth.replace("-", "년 ")}월</span>
          {sessions && sessions.length > 0 && (
            <span className="block text-xs text-muted-foreground">{sessions.length}회 · {formatMinutes(sessions.reduce((sum, s) => sum + s.durationMin, 0))}</span>
          )}
        </span>
        <Button variant="ghost" size="sm" className="min-w-11" aria-label="다음 달" onClick={() => changeMonth(1)}>›</Button>
      </div>
      <MonthCalendar month={shownMonth} activeDates={new Set(sessions?.map((s) => s.date))}
        selectedDate={selectedDate} onSelect={setSelectedDate} />
      <RecordList sessions={visible} events={events} names={names} empty={<>
        <p>이 달에는 기록이 없어요.</p>
        <Button asChild size="lg" className="mt-3 w-full"><Link href="/record/">+ 기록하기</Link></Button>
      </>} />
    </>
  );
}

export default function RecordsPage() {
  const [query, setQuery] = useState(() => readHash("q"));
  useEffect(() => writeHash({ q: query }), [query]);
  const names = useTechniqueNames();
  const results = useSearchResults(query, names ?? new Map());
  if (!names) return <PageShell title="기록"><div className="min-h-screen" role="status" data-loading><span className="sr-only">불러오는 중</span></div></PageShell>;

  return (
    <PageShell title="기록">
      <Input type="search" name="records-query" aria-label="전체 기록 검색" className="mb-3" placeholder="메모·기술 이름으로 검색" value={query} onChange={(e) => setQuery(e.target.value)} />
      {query.trim()
        ? <>
            <p className="text-sm text-muted-foreground">{results.sessions ? `${results.sessions.length}개 기록` : "찾는 중…"}</p>
            <RecordList sessions={results.sessions} events={results.events} names={names} empty="맞는 기록이 없어요." />
          </>
        : <MonthView names={names} />}
    </PageShell>
  );
}
