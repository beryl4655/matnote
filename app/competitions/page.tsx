"use client";

import { useEffect, useState } from "react";
import { type Competition, type FormatFilter, deadlineDays, regionOf, upcomingCompetitions } from "@/lib/competitions";
import { SELECT_CLASS } from "@/components/ui/select-class";
import { COMPETITIONS } from "@/lib/competitionData";
import { localIsoDate } from "@/lib/date";
import { PageShell } from "@/components/PageShell";
import { CompetitionDays } from "@/components/competitions/CompetitionDays";
import { CompetitionSheet } from "@/components/competitions/CompetitionSheet";
import { SegmentTabs } from "@/components/SegmentTabs";
import { useFavorites } from "@/components/FavoriteButton";
import { cn } from "@/lib/utils";
import { readHash, writeHash } from "@/lib/hashState";

// 다른 화면(배우기·인사이트)과 같은 알약 탭. 탭 key는 빈 값을 못 써서 "전체"만 "all"로 두고 바꿔 읽는다.
const FORMAT_TABS = [{ key: "all", label: "전체" }, { key: "도복", label: "도복" }, { key: "노기", label: "노기" }] as const;
const toFormat = (key: string): FormatFilter => (key === "도복" || key === "노기" ? key : "");

type Filters = { onlyStarred: boolean; region: string };

// 자주 안 쓰는 관심 대회·지역 고르기는 "필터" 버튼 안에 접어 둔다 (목록 위를 가볍게).
function FilterPanel({ filters, onChange, regions, starredCount }: { filters: Filters; onChange: (f: Filters) => void; regions: string[]; starredCount: number }) {
  return (
    <div className="mb-3 flex items-center gap-2 rounded-xl bg-muted/60 p-2">
      <button type="button" aria-pressed={filters.onlyStarred} onClick={() => onChange({ ...filters, onlyStarred: !filters.onlyStarred })}
        className={cn("min-h-11 shrink-0 rounded-full border bg-background px-3.5 text-sm", filters.onlyStarred ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
        ★ 관심 대회 {starredCount}
      </button>
      <select name="region" aria-label="지역" className={cn(SELECT_CLASS, "min-w-0 flex-1 bg-background")} value={filters.region} onChange={(e) => onChange({ ...filters, region: e.target.value })}>
        <option value="">전체 지역</option>
        {regions.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
    </div>
  );
}

function FilterButton({ open, active, onClick }: { open: boolean; active: number; onClick: () => void }) {
  return (
    <button type="button" aria-expanded={open} onClick={onClick}
      className={cn("min-h-11 rounded-full border px-4 text-sm text-foreground", active && "border-foreground font-semibold")}>
      필터{active > 0 && ` ${active}`}
    </button>
  );
}

// 접수가 끝난 대회는 맨 아래에 접어 둔다 — 신청할 대회를 찾는 사람에게 먼저 보이지 않게, 구경·응원할 사람은 펼쳐 보게.
function ClosedSection({ list, today, starred, onOpen }: { list: Competition[]; today: string; starred: string[]; onOpen: (c: Competition) => void }) {
  const [open, setOpen] = useState(false);
  if (list.length === 0) return null;
  return (
    <div className="mt-4 border-t">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex min-h-12 w-full items-center justify-between text-sm text-muted-foreground">
        접수 끝난 대회 {list.length}개 <span aria-hidden>{open ? "▴" : "▾"}</span>
      </button>
      {open && <CompetitionDays list={list} today={today} dim starred={starred} onOpen={onOpen} />}
    </div>
  );
}

function emptyText({ onlyStarred, region }: Filters) {
  if (onlyStarred) return "관심 대회가 없어요. 대회를 누르고 ☆를 누르면 여기에 모여요.";
  if (region) return `${region} 지역에 예정된 대회가 없어요. 다른 지역도 확인해 보세요.`;
  return "예정된 대회가 없어요.";
}

// 검색 결과에서 /competitions/#대회id 로 오면 그 대회 상세를 바로 연다.
// 주소의 #대회id는 바로 지운다 — 남아 있으면 뒤로 돌아올 때 시트가 다시 열리고, 아래 필터 상태(#)와 섞인다.
function useHashCompetition(onFound: (c: Competition) => void) {
  useEffect(() => {
    const found = COMPETITIONS.find((c) => c.id === decodeURIComponent(window.location.hash.slice(1)));
    if (!found) return;
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    onFound(found);
  }, [onFound]);
}

const FORMAT_VALUES: FormatFilter[] = ["도복", "노기"];
type View = { format: FormatFilter; filters: Filters };

// 고른 탭·필터를 주소 # 뒤에 둔다: 대회 시트에서 규정 화면에 다녀오거나 새로고침해도 그대로 (기술 사전과 같은 방식).
// 정적 화면과 첫 그림이 같아야 해서, 주소는 화면이 뜬 뒤에 읽고 그 전엔 빈 자리만 둔다.
// ☰ 메뉴·홈 카드로 다시 들어오면 주소에 #가 없어 필터가 풀리므로, 같은 탭 동안은 마지막 값을 따로 기억해 둔다.
const VIEW_STORE_KEY = "matnote.competitionView";
const VIEW_KEYS = ["format", "fav", "region"] as const;

// 주소 #에 탭·필터 값이 하나라도 있으면 그걸, 없으면(검색에서 온 #대회id 포함) 기억해 둔 값을 쓴다.
function initialViewParams() {
  if (VIEW_KEYS.some((k) => readHash(k))) return new URLSearchParams(window.location.hash.slice(1));
  try {
    return new URLSearchParams(sessionStorage.getItem(VIEW_STORE_KEY) ?? "");
  } catch {
    return new URLSearchParams();
  }
}

function saveView(values: Record<(typeof VIEW_KEYS)[number], string>) {
  writeHash(values);
  try {
    sessionStorage.setItem(VIEW_STORE_KEY, new URLSearchParams(values).toString());
  } catch {
    // 저장소가 막히면 주소 #로만 기억한다.
  }
}

function useCompetitionView() {
  const [view, setView] = useState<View | null>(null);
  useEffect(() => {
    const params = initialViewParams();
    const format = FORMAT_VALUES.find((v) => v === params.get("format")) ?? "";
    setView({ format, filters: { onlyStarred: params.get("fav") === "1", region: params.get("region") ?? "" } });
  }, []);
  useEffect(() => {
    if (view) saveView({ format: view.format, fav: view.filters.onlyStarred ? "1" : "", region: view.filters.region });
  }, [view]);
  return { view, setFormat: (format: FormatFilter) => setView((v) => v && { ...v, format }), setFilters: (filters: Filters) => setView((v) => v && { ...v, filters }) };
}

const lastVerified = () => COMPETITIONS.map((c) => c.verifiedAt).sort().at(-1);
const verifiedLabel = (iso?: string) => (iso ? `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8))}일` : "-");

export default function CompetitionsPage() {
  const [selected, setSelected] = useState<Competition | null>(null);
  useHashCompetition(setSelected);
  const { view, setFormat, setFilters } = useCompetitionView();
  const format = view?.format ?? "";
  const filters = view?.filters ?? { onlyStarred: false, region: "" };
  const [filterOpen, setFilterOpen] = useState(false);
  const starred = useFavorites("favoriteCompetitions") ?? [];
  const today = localIsoDate();
  const all = upcomingCompetitions(COMPETITIONS, today, format);
  // 지금 남아 있는 대회의 지역만 고를 수 있게 한다 (가까운 대회부터 찾기 쉽게).
  const regions = [...new Set(all.map(regionOf))].sort((a, b) => a.localeCompare(b, "ko"));
  const shown = all.filter((c) => (!filters.onlyStarred || starred.includes(c.id)) && (!filters.region || regionOf(c) === filters.region));
  const isClosed = (c: Competition) => (deadlineDays(c, today) ?? 0) < 0;
  const open = shown.filter((c) => !isClosed(c));
  const active = Number(filters.onlyStarred) + Number(Boolean(filters.region));
  const closeSheet = () => setSelected(null);
  if (!view) return <div className="min-h-screen" role="status" data-loading><span className="sr-only">불러오는 중</span></div>;

  return (
    <PageShell title="대회 일정" action={<FilterButton open={filterOpen} active={active} onClick={() => setFilterOpen((v) => !v)} />}>
      {filterOpen && <FilterPanel filters={filters} onChange={setFilters} regions={regions} starredCount={starred.length} />}
      <SegmentTabs tabs={FORMAT_TABS} active={format || "all"} onSelect={(key) => setFormat(toFormat(key))} />
      <CompetitionDays list={open} today={today} starred={starred} onOpen={setSelected} />
      {open.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{shown.length ? "지금 접수 중인 대회가 없어요." : emptyText(filters)}</p>}
      <ClosedSection list={shown.filter(isClosed)} today={today} starred={starred} onOpen={setSelected} />
      <p className="pb-6 pt-4 text-xs text-muted-foreground">{verifiedLabel(lastVerified())}에 공식 페이지에서 확인한 일정이에요. 신청 전에 공식 페이지를 꼭 확인하세요.</p>
      <CompetitionSheet competition={selected} today={today} onClose={closeSheet} />
    </PageShell>
  );
}
