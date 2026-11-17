"use client";

import { useState } from "react";
import Link from "next/link";
import { type FormatFilter, groupByMonth, regionOf, upcomingCompetitions } from "@/lib/competitions";
import { SELECT_CLASS } from "@/components/ui/select-class";
import { COMPETITIONS } from "@/lib/competitionData";
import { localIsoDate } from "@/lib/date";
import { PageShell } from "@/components/PageShell";
import { CompetitionCard } from "@/components/competitions/CompetitionCard";
import { useFavorites } from "@/components/FavoriteButton";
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
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [region, setRegion] = useState("");
  const starred = useFavorites("favoriteCompetitions") ?? [];
  const today = localIsoDate();
  const all = upcomingCompetitions(COMPETITIONS, today, format);
  // 지금 남아 있는 대회의 지역만 고를 수 있게 한다 (가까운 대회부터 찾기 쉽게).
  const regions = [...new Set(all.map(regionOf))].sort((a, b) => a.localeCompare(b, "ko"));
  const upcoming = all.filter((c) => (!onlyStarred || starred.includes(c.id)) && (!region || regionOf(c) === region));
  const groups = groupByMonth(upcoming);

  return (
    <PageShell title="대회 일정">
      <FormatTabs value={format} onChange={setFormat} />
      <div className="mb-4 flex items-center gap-2">
        <button type="button" aria-pressed={onlyStarred} onClick={() => setOnlyStarred((v) => !v)}
          className={cn("min-h-10 shrink-0 rounded-full border px-3.5 text-sm", onlyStarred ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
          ★ 관심 대회 {starred.length}
        </button>
        <select name="region" aria-label="지역" className={cn(SELECT_CLASS, "min-w-0 flex-1")} value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">전체 지역</option>
          {regions.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      {/* 대회마다 쓰는 규정이 달라서, 카드의 "규정"과 함께 볼 수 있게 한 번만 안내한다 */}
      <Link href="/learn/?tab=rules#domestic-rules" className="-mt-2 mb-3 flex min-h-10 items-center text-sm font-medium underline-offset-2 hover:underline">대회마다 규정이 달라요 · IBJJF·대한주짓수회 규정 알아보기 ›</Link>
      {groups.map(({ month, items }) => (
        <section key={month} className="mb-5">
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{month} · {items.length}개</h2>
          <div className="space-y-2">{items.map((c) => <CompetitionCard key={c.id} competition={c} today={today} />)}</div>
        </section>
      ))}
      {groups.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {region && !onlyStarred ? `${region} 지역에 예정된 대회가 없습니다. 다른 지역도 확인해 보세요.` : onlyStarred ? "관심 대회가 없습니다. 대회 카드의 ☆를 누르면 여기에 모이고, 홈에도 먼저 보입니다." : "예정된 대회가 없습니다."}
        </p>
      )}
      <p className="pb-6 text-xs text-muted-foreground">
        국내에서 열리는 대회를 공식 홈페이지·공지에서 확인해 정리했습니다 (최종 확인 {lastVerified() ?? "-"}). 일정·접수는 바뀔 수 있으니 신청 전에 대회 공식 페이지를 꼭 확인하세요. 도복·노기 구분이 공지되지 않은 대회는 두 목록에 모두 나옵니다.
      </p>
    </PageShell>
  );
}
