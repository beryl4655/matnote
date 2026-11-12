"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import { deleteRecord } from "@/lib/record";
import { PageShell } from "@/components/PageShell";
import { MonthCalendar } from "@/components/records/MonthCalendar";
import { RecordCard } from "@/components/records/RecordCard";
import { Button } from "@/components/ui/button";

function shiftMonth(month: string, delta: number) {
  const [year, monthNo] = month.split("-").map(Number);
  return localIsoDate(new Date(year, monthNo - 1 + delta, 1)).slice(0, 7);
}

// 날짜는 YYYY-MM-DD 문자열이라 "-31"을 상한으로 두면 30일·28일 달도 문자열 비교로 정확히 걸린다.
function useMonthRecords(month: string) {
  const [from, to] = [`${month}-01`, `${month}-31`];
  const sessions = useLiveQuery(() => db.sessions.where("date").between(from, to, true, true).reverse().sortBy("date"), [month]);
  const events = useLiveQuery(() => db.sparringEvents.where("date").between(from, to, true, true).toArray(), [month]) ?? [];
  const techniques = useLiveQuery(() => db.techniques.toArray()) ?? [];
  const techniqueNames = new Map(techniques.map((t) => [t.id!, t.nameKo]));
  return { sessions, events, techniqueNames };
}

async function confirmAndDelete(id: number) {
  if (window.confirm("이 기록을 삭제할까요? 스파링 기록도 함께 지워지며 되돌릴 수 없습니다.")) await deleteRecord(id);
}

export default function RecordsPage() {
  const [month, setMonth] = useState(() => localIsoDate().slice(0, 7));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const { sessions, events, techniqueNames } = useMonthRecords(month);
  const visible = (sessions ?? []).filter((s) => !selectedDate || s.date === selectedDate);

  function changeMonth(delta: number) {
    setMonth(shiftMonth(month, delta));
    setSelectedDate(null);
  }

  return (
    <PageShell title="기록">
      <div className="mb-3 flex items-center justify-between">
        <Button variant="ghost" size="sm" aria-label="이전 달" onClick={() => changeMonth(-1)}>‹</Button>
        <span className="font-medium">{month.replace("-", "년 ")}월</span>
        <Button variant="ghost" size="sm" aria-label="다음 달" onClick={() => changeMonth(1)}>›</Button>
      </div>
      <MonthCalendar month={month} activeDates={new Set(sessions?.map((s) => s.date))}
        selectedDate={selectedDate} onSelect={setSelectedDate} />
      <div className="mt-4 space-y-3">
        {sessions && visible.length === 0 && <p className="text-sm text-muted-foreground">이 달에는 기록이 없습니다.</p>}
        {visible.map((s) => (
          <RecordCard key={s.id} session={s} techniqueNames={techniqueNames}
            events={events.filter((e) => e.sessionId === s.id)} onDelete={confirmAndDelete} />
        ))}
      </div>
    </PageShell>
  );
}
