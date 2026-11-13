"use client";

import { useState } from "react";
import { type FormatFilter, groupByMonth, upcomingCompetitions } from "@/lib/competitions";
import { COMPETITIONS } from "@/lib/competitionData";
import { localIsoDate } from "@/lib/date";
import { PageShell } from "@/components/PageShell";
import { CompetitionCard } from "@/components/competitions/CompetitionCard";
import { cn } from "@/lib/utils";

const FILTERS: { value: FormatFilter; label: string }[] = [
  { value: "", label: "전체" },
  { value: "도복", label: "도복" },
  { value: "노기", label: "노기" },
];

function FormatTabs({ value, onChange }: { value: FormatFilter; onChange: (v: FormatFilter) => void }) {
  return (
    <div role="tablist" className="mb-4 grid grid-cols-3 rounded-lg border p-1">
      {FILTERS.map((f) => (
        <button key={f.label} type="button" role="tab" aria-selected={value === f.value} onClick={() => onChange(f.value)}
          className={cn("min-h-11 rounded-md text-sm", value === f.value ? "bg-foreground text-background" : "text-muted-foreground")}>
          {f.label}
        </button>
      ))}
    </div>
  );
}

const lastVerified = () => COMPETITIONS.map((c) => c.verifiedAt).sort().at(-1);

export default function CompetitionsPage() {
  const [format, setFormat] = useState<FormatFilter>("");
  const today = localIsoDate();
  const groups = groupByMonth(upcomingCompetitions(COMPETITIONS, today, format));

  return (
    <PageShell title="대회 일정">
      <FormatTabs value={format} onChange={setFormat} />
      {groups.map(({ month, items }) => (
        <section key={month} className="mb-5">
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{month} · {items.length}개</h2>
          <div className="space-y-2">{items.map((c) => <CompetitionCard key={c.id} competition={c} today={today} />)}</div>
        </section>
      ))}
      {groups.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">예정된 대회가 없습니다.</p>}
      <p className="pb-6 text-xs text-muted-foreground">
        국내에서 열리는 대회를 공식 홈페이지·공지에서 확인해 정리했습니다 (최종 확인 {lastVerified() ?? "-"}). 일정·접수는 바뀔 수 있으니 신청 전에 대회 공식 페이지를 꼭 확인하세요. 도복·노기 구분이 공지되지 않은 대회는 두 목록에 모두 나옵니다.
      </p>
    </PageShell>
  );
}
