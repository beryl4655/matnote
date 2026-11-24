"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { readHash, writeHash } from "@/lib/hashState";
import { db, type Technique } from "@/lib/db";
import { loadSettings } from "@/lib/settings";
import { groupTechniques } from "@/lib/techniques";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";
import { START_POSITIONS, type StartPosition } from "@/lib/techniqueGuide";
import { useTechniqueMarks } from "@/components/learn/TechniqueMarks";
import { positionHref, positionImage } from "@/components/learn/PositionCard";
import { TechniqueRow } from "@/components/learn/TechniqueRow";
import { LEVEL_FILTERS, type LevelFilter, type ViewFilters, TechniqueViewSheet, levelLabel } from "@/components/learn/TechniqueViewSheet";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ALL_LEVELS = "all"; // 주소에 "전체 띠"를 적는 값
const levelFromHash = (v: string): LevelFilter | null => (v === ALL_LEVELS ? "" : (LEVEL_FILTERS as readonly string[]).includes(v) && v ? (v as LevelFilter) : null);
const levelOf = (nameKo: string) => TECHNIQUE_INDEX.find((g) => g.nameKo === nameKo)?.level;

// 자세 묶음마다 앱에 들어 있는 자세 그림을 붙인다. 이스케이프(아래에서 빠져나오기)·직접 만든 자세는 맞는 그림이 없어 아이콘으로.
const POSITION_IMAGES: Partial<Record<string, StartPosition>> = {
  스탠딩: "standing", 가드: "closed-guard", 하프가드: "half-guard", 패스: "guard-top", 사이드: "side-control",
  마운트: "mount", 백: "back-control", 터틀: "turtle", 레그락: "leg-entanglement",
};
const THUMB = "h-11 w-[66px] shrink-0 rounded-lg";

function Thumb({ position }: { position: string }) {
  const key = POSITION_IMAGES[position];
  if (!key) return <span aria-hidden className={cn(THUMB, "flex items-center justify-center bg-muted text-xl text-muted-foreground")}>↩</span>;
  return <Image src={positionImage(key)} alt="" width={66} height={44} className={cn(THUMB, "bg-[#f1f3f6] object-cover")} />;
}

type Marks = { isPracticed: (t: Technique) => boolean; notedNames: Set<string> };

function Row({ technique: t, marks, trailing }: { technique: Technique; marks: Marks; trailing: string }) {
  return <TechniqueRow nameKo={t.nameKo} practiced={marks.isPracticed(t)} noted={marks.notedNames.has(t.nameKo)} trailing={trailing} />;
}

// 펼친 묶음 위에 그 묶음의 시작 자세(가드 → 클로즈드·오픈·버터플라이…)로 가는 칩. 자세 화면은 여기와 기술 화면에서 들어간다.
// 이스케이프는 상대가 잡은 자세가 9가지로 흩어져 있어 칩을 두지 않는다.
function PositionChips({ position }: { position: string }) {
  if (position === "이스케이프") return null;
  const keys = [...new Set(TECHNIQUE_INDEX.filter((t) => t.position === position).map((t) => t.startPosition))];
  if (keys.length === 0) return null;
  return (
    <div className="px-4 pb-2 pt-1">
      <p className="text-xs text-muted-foreground">자세 알아보기</p>
      <div className="-mx-4 mt-1.5 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]">
        {keys.map((k) => <Link key={k} href={positionHref(k)} className="flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border bg-background px-3.5 text-sm active:bg-muted">{START_POSITIONS[k].label}&nbsp;›</Link>)}
      </div>
    </div>
  );
}

const typeOf = (t: Technique) => TECHNIQUE_INDEX.find((g) => g.nameKo === t.nameKo)?.type ?? "직접 추가";

// 자세별로 접어 둔다: 92개를 한 번에 펼치면 스크롤이 너무 길어서. 브라우저 기본 <details>라 키보드·화면 읽기가 그대로 된다.
function PositionGroup({ position, items, marks, open, onToggle, showLevel }: { position: string; items: Technique[]; marks: Marks; open: boolean; onToggle: (open: boolean) => void; showLevel: boolean }) {
  const done = items.filter(marks.isPracticed).length;
  return (
    <details open={open} onToggle={(e) => onToggle(e.currentTarget.open)} className="border-b">
      <summary className={cn("flex min-h-15 cursor-pointer list-none items-center gap-3.5 px-4 py-2 active:bg-muted [&::-webkit-details-marker]:hidden", open && "bg-muted/50")}>
        <Thumb position={position} />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{position}</span>
          <span className="block text-xs text-muted-foreground">{done > 0 ? `${done} / ${items.length}개 연습함` : `${items.length}개`}</span>
        </span>
        <span aria-hidden className="text-xs text-muted-foreground">{open ? "▴" : "▾"}</span>
      </summary>
      <PositionChips position={position} />
      <ul className="pb-2">
        {items.map((t) => <Row key={t.id ?? t.nameKo} technique={t} marks={marks} trailing={showLevel && levelOf(t.nameKo) ? `${typeOf(t)} · ${levelLabel(levelOf(t.nameKo)!)}` : typeOf(t)} />)}
      </ul>
    </details>
  );
}

function emptyMessage(f: ViewFilters & { favoriteCount: number; noteCount: number; query: string }) {
  if (f.onlyFavorites && f.favoriteCount === 0) return "아직 즐겨찾기한 기술이 없어요. 기술 화면의 ☆를 누르면 여기에 모여요.";
  if (f.onlyNoted && f.noteCount === 0) return "아직 메모한 기술이 없어요. 기술 화면 아래 \"내 메모\"에 적으면 여기에 모여요.";
  if (f.onlyNew && !f.query) return "이 띠의 기술을 모두 연습했어요!";
  return "찾는 기술이 없어요.";
}

// 배우기 진도: 수련 기록에 체크한 기술 수 / 지금 보는 띠의 기술 수.
function Progress({ done, total, label }: { done: number; total: number; label: string }) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <>
      <p className="truncate text-[13px] text-muted-foreground"><b className="text-emerald-700 dark:text-emerald-400">{done}</b> / {total} 연습함</p>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${label} 기술 진도`}>
        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${percent}%` }} />
      </div>
    </>
  );
}

function ViewBar({ label, activeCount, onOpen, children }: { label: string; activeCount: number; onOpen: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-haspopup="dialog" onClick={onOpen} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-foreground px-3.5 text-sm font-semibold">
        {label}
        {activeCount > 0 && <span className="rounded-full bg-foreground px-1.5 text-xs leading-5 text-background"><span className="sr-only">필터 </span>{activeCount}</span>}
        <span aria-hidden>▾</span>
      </button>
      <div className="min-w-0 flex-1">{children}</div>
      <Link href="/learn/mine/" className="flex min-h-11 shrink-0 items-center text-sm text-muted-foreground">내 기술 ›</Link>
    </div>
  );
}

// 흰띠에게만 보이는 첫걸음 안내. 그 위 띠는 메뉴·검색으로 찾아간다.
function BasicsCard() {
  return (
    <Link href="/learn/basics/" className="flex items-center gap-3 rounded-2xl bg-blue-50 px-3.5 py-3 active:opacity-80 dark:bg-blue-950/50">
      <span aria-hidden className="text-2xl">🥋</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">처음이라면 흰띠 첫걸음부터</span>
        <span className="block text-xs text-muted-foreground">몸풀기 · 낙법 · 기본기</span>
      </span>
      <span aria-hidden className="text-muted-foreground">›</span>
    </Link>
  );
}

// 검색어·필터·펼친 자세는 주소 # 뒤에 둔다: 기술을 보고 뒤로 와도 그대로 (기본값이면 비운다).
function useGuideState() {
  const [query, setQuery] = useState(() => readHash("q"));
  const [chosenLevel, setLevel] = useState<LevelFilter | null>(() => levelFromHash(readHash("level")));
  const [flags, setFlags] = useState(() => ({ onlyFavorites: readHash("fav") === "1", onlyNew: readHash("new") === "1", onlyNoted: readHash("noted") === "1" }));
  const [openPositions, setOpenPositions] = useState(() => readHash("open").split(",").filter(Boolean));
  useEffect(() => {
    const flag = (on: boolean) => (on ? "1" : "");
    writeHash({ q: query, level: chosenLevel === null ? "" : chosenLevel || ALL_LEVELS, fav: flag(flags.onlyFavorites), new: flag(flags.onlyNew), noted: flag(flags.onlyNoted), open: openPositions.join(",") });
  }, [query, chosenLevel, flags, openPositions]);
  const togglePosition = (position: string, open: boolean) => setOpenPositions((list) => (open ? [...new Set([...list, position])] : list.filter((p) => p !== position)));
  return { query, setQuery, chosenLevel, setLevel, flags, setFlags, openPositions, togglePosition };
}

export function TechniqueGuide() {
  const s = useGuideState();
  const [sheetOpen, setSheetOpen] = useState(false);
  const belt = useLiveQuery(async () => (await loadSettings())?.belt ?? "white");
  // 흰띠면 처음엔 흰띠 기술부터 보여 준다. 사용자가 고르면 그 선택을 따른다.
  const level: LevelFilter = s.chosenLevel ?? (belt === "white" ? "흰띠" : "");
  const filters: ViewFilters = { level, ...s.flags };
  const techniques = useLiveQuery(() => db.techniques.toArray());
  const { ready, favorites, practicedNames, notedNames, notes } = useTechniqueMarks();
  const marks: Marks = { isPracticed: (t) => practicedNames.has(t.nameKo), notedNames };
  const searching = s.query.trim() !== "";
  // 띠 필터는 교본 기술에만: 직접 만든 기술은 늘 보이고, 검색할 때는 모든 띠에서 찾는다.
  const inLevel = (techniques ?? []).filter((t) => !level || searching || (t.isCustom && levelOf(t.nameKo) === undefined) || levelOf(t.nameKo) === level);
  const visible = inLevel.filter((t) => (!filters.onlyFavorites || favorites.includes(t.nameKo)) && (!filters.onlyNew || !marks.isPracticed(t)) && (!filters.onlyNoted || notedNames.has(t.nameKo)));
  const groups = groupTechniques(visible, s.query, notes);
  // 검색·즐겨찾기·메모는 결과가 적어 자세 묶음 없이 바로 보여 준다.
  const flat = searching || filters.onlyFavorites || filters.onlyNoted;
  // 진도는 교본 기술만 센다 ("전체 띠"여도 직접 만든 기술은 빼서 x/y가 정확하게).
  const progressPool = (techniques ?? []).filter((t) => levelOf(t.nameKo) !== undefined && (!level || levelOf(t.nameKo) === level));
  const done = progressPool.filter(marks.isPracticed).length;
  const activeCount = Number(filters.onlyFavorites) + Number(filters.onlyNew) + Number(filters.onlyNoted);
  // 기기 저장소를 다 읽기 전엔 빈 자리만 둔다 — 개수·✓ 표시가 0에서 바뀌며 깜빡이지 않게.
  if (!techniques || !ready || belt === undefined) return <div className="min-h-screen" role="status" data-loading><span className="sr-only">불러오는 중</span></div>;

  return (
    <div className="space-y-3">
      <Input type="search" name="technique-query" aria-label="기술 사전 검색" placeholder="기술·내 메모 찾기 (모든 띠)" value={s.query} onChange={(e) => s.setQuery(e.target.value)} />
      {belt === "white" && !searching && <BasicsCard />}
      <ViewBar label={levelLabel(level)} activeCount={activeCount} onOpen={() => setSheetOpen(true)}>
        {searching ? <p className="truncate text-[13px] text-muted-foreground">모든 띠에서 {groups.reduce((n, g) => n + g.items.length, 0)}개</p> : <Progress done={done} total={progressPool.length} label={levelLabel(level)} />}
      </ViewBar>
      {!searching && done === 0 && <p className="text-xs text-muted-foreground">수련 기록에 기술을 체크하면 ✓ 표시와 진도가 쌓여요.</p>}
      <div className="-mx-4 border-t">
        {flat ? (
          <ul className="divide-y">
            {groups.flatMap((g) => g.items).map((t) => <Row key={t.id ?? t.nameKo} technique={t} marks={marks} trailing={`${levelOf(t.nameKo) ? levelLabel(levelOf(t.nameKo)!) : "직접 추가"} · ${t.position}`} />)}
          </ul>
        ) : (
          groups.map(({ position, items }) => <PositionGroup key={position} position={position} items={items} marks={marks} open={s.openPositions.includes(position)} onToggle={(o) => s.togglePosition(position, o)} showLevel={!level} />)
        )}
      </div>
      {groups.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{emptyMessage({ ...filters, favoriteCount: favorites.length, noteCount: notedNames.size, query: s.query })}</p>}
      {belt !== "white" && <Link href="/learn/basics/" className="flex min-h-11 items-center pb-4 text-sm text-muted-foreground">흰띠 첫걸음 (몸풀기·기본기)&nbsp;›</Link>}
      <TechniqueViewSheet open={sheetOpen} onClose={() => setSheetOpen(false)} favoriteCount={favorites.length} noteCount={notedNames.size} filters={filters}
        onChange={(f) => { s.setLevel(f.level); s.setFlags({ onlyFavorites: f.onlyFavorites, onlyNew: f.onlyNew, onlyNoted: f.onlyNoted }); }} />
    </div>
  );
}
