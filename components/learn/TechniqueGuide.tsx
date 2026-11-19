"use client";

import { useEffect, useState } from "react";
import { readHash, writeHash } from "@/lib/hashState";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type Technique } from "@/lib/db";
import { loadSettings } from "@/lib/settings";
import { LearnShortcuts } from "@/components/learn/LearnShortcuts";
import { groupTechniques } from "@/lib/techniques";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { LEVELS } from "@/lib/techniqueGuide";
import { MarkBadges, useTechniqueMarks } from "@/components/learn/TechniqueMarks";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function TechniqueRow({ technique, practiced, noted, showLevel }: { technique: Technique; practiced: boolean; noted: boolean; showLevel: boolean }) {
  const guide = TECHNIQUE_INDEX.find((g) => g.nameKo === technique.nameKo);
  return (
    <li>
      <Link href={techniqueHref(technique.nameKo)} className="flex min-h-13 items-center justify-between gap-2 px-3 py-2 active:bg-muted">
        <span className="min-w-0">
          <span className="block">{technique.nameKo}</span>
          {/* 표시는 영어 이름 줄에 둔다 — 긴 이름 옆에서 다음 줄로 밀려 줄 높이가 들쭉날쭉해지지 않게 */}
          <span className="block text-xs text-muted-foreground">{technique.nameEn}<MarkBadges practiced={practiced} noted={noted} /></span>
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">{guide ? (showLevel ? `${guide.type} · ${guide.level}` : guide.type) : "직접 추가"}&nbsp;›</span>
      </Link>
    </li>
  );
}

// 기록할 때 쓰는 기술 목록(사용자가 추가한 기술 포함)을 보여 주고, 누르면 단계별 교본으로 간다.
const LEVEL_FILTERS = ["", ...LEVELS] as const;
type LevelFilter = (typeof LEVEL_FILTERS)[number];
const ALL_LEVELS = "all"; // 주소에 "전체 띠"를 적는 값
const levelFromHash = (v: string): LevelFilter | null => (v === ALL_LEVELS ? "" : (LEVEL_FILTERS as readonly string[]).includes(v) && v ? (v as LevelFilter) : null);
const levelOf = (nameKo: string) => TECHNIQUE_INDEX.find((g) => g.nameKo === nameKo)?.level;

function FilterChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("min-h-11 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-sm", on ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
      {children}
    </button>
  );
}

function emptyMessage(f: { onlyFavorites: boolean; favoriteCount: number; onlyNew: boolean; onlyNoted: boolean; noteCount: number; query: string }) {
  if (f.onlyFavorites && f.favoriteCount === 0) return "아직 즐겨찾기한 기술이 없어요. 기술 화면의 ☆를 누르면 여기에 모여요.";
  if (f.onlyNoted && f.noteCount === 0) return "아직 메모한 기술이 없어요. 기술 화면 아래 \"내 메모\"에 적으면 여기에 모여요.";
  if (f.onlyNew && !f.query) return "이 띠의 기술을 모두 연습했어요!";
  return "찾는 기술이 없어요.";
}

// 배우기 진도: 수련 기록에 체크한 기술 수 / 지금 보는 띠의 기술 수.
function Progress({ done, total, label }: { done: number; total: number; label: string }) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="rounded-lg bg-muted px-3 py-2.5">
      <p className="mb-1.5 text-sm">{label} <b>{done}</b> / {total}개 연습함</p>
      <div className="h-2 overflow-hidden rounded-full bg-background" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${label} 진도`}>
        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${percent}%` }} />
      </div>
      {done === 0 && <p className="mt-1.5 text-xs text-muted-foreground">수련 기록에 기술을 체크하면 ✓ 표시와 진도가 쌓여요.</p>}
    </div>
  );
}

export function TechniqueGuide() {
  // 검색어·필터는 주소 # 뒤에 둔다: 기술을 보고 뒤로 와도 그대로 (기본값이면 비운다)
  const [query, setQuery] = useState(() => readHash("q"));
  // 흰띠면 처음엔 흰띠 기술부터 보여 준다. 사용자가 고르면 그 선택을 따른다.
  const [chosenLevel, setLevel] = useState<LevelFilter | null>(() => levelFromHash(readHash("level")));
  const belt = useLiveQuery(async () => (await loadSettings())?.belt ?? "white");
  const level: LevelFilter = chosenLevel ?? (belt === "white" ? "흰띠" : "");
  const [onlyFavorites, setOnlyFavorites] = useState(() => readHash("fav") === "1");
  const [onlyNew, setOnlyNew] = useState(() => readHash("new") === "1");
  const [onlyNoted, setOnlyNoted] = useState(() => readHash("noted") === "1");
  useEffect(() => {
    const flag = (on: boolean) => (on ? "1" : "");
    writeHash({ q: query, level: chosenLevel === null ? "" : chosenLevel || ALL_LEVELS, fav: flag(onlyFavorites), new: flag(onlyNew), noted: flag(onlyNoted) });
  }, [query, chosenLevel, onlyFavorites, onlyNew, onlyNoted]);
  const techniques = useLiveQuery(() => db.techniques.toArray());
  const { ready, favorites, practicedNames, notedNames, notes } = useTechniqueMarks();
  const isPracticed = (t: Technique) => practicedNames.has(t.nameKo);
  // 띠 필터는 교본 기술에만: 직접 만든 기술은 늘 보이고, 검색할 때는 모든 띠에서 찾는다.
  const inLevel = (techniques ?? []).filter((t) => !level || query.trim() !== "" || (t.isCustom && levelOf(t.nameKo) === undefined) || levelOf(t.nameKo) === level);
  const visible = inLevel.filter((t) => (!onlyFavorites || favorites.includes(t.nameKo)) && (!onlyNew || !isPracticed(t)) && (!onlyNoted || notedNames.has(t.nameKo)));
  const groups = groupTechniques(visible, query, notes);
  // 진도는 교본 기술만 센다 ("전체 띠"여도 직접 만든 기술은 빼서 x/y가 정확하게).
  const progressPool = (techniques ?? []).filter((t) => levelOf(t.nameKo) !== undefined && (!level || levelOf(t.nameKo) === level));
  // 기기 저장소를 다 읽기 전엔 빈 자리만 둔다 — 개수·✓ 표시가 0에서 바뀌며 깜빡이지 않게.
  if (!techniques || !ready || belt === undefined) return <div className="min-h-screen" role="status" data-loading><span className="sr-only">불러오는 중</span></div>;

  return (
    <div className="space-y-4">
      <LearnShortcuts beginner={belt === "white"} />
      <Input type="search" name="technique-query" aria-label="기술 사전 검색" placeholder="기술 이름·내 메모로 찾기 (모든 띠)" value={query} onChange={(e) => setQuery(e.target.value)} />
      {/* 필터 7개를 한 줄에 두고 옆으로 밀어 본다 — 여러 줄을 차지해 기술 목록이 늦게 나오지 않게 */}
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {LEVEL_FILTERS.map((l) => <FilterChip key={l || "all"} on={level === l} onClick={() => setLevel(l)}>{l || "전체 띠"}</FilterChip>)}
        <FilterChip on={onlyFavorites} onClick={() => setOnlyFavorites((v) => !v)}>★ 즐겨찾기 {favorites.length}</FilterChip>
        <FilterChip on={onlyNew} onClick={() => setOnlyNew((v) => !v)}>안 해본 기술</FilterChip>
        <FilterChip on={onlyNoted} onClick={() => setOnlyNoted((v) => !v)}>📝 내 메모 {notedNames.size}</FilterChip>
      </div>
      {techniques && !query.trim() && <Progress done={progressPool.filter(isPracticed).length} total={progressPool.length} label={level ? `${level} 기술` : "전체 기술"} />}
      {groups.map(({ position, items }) => (
        <section key={position}>
          <h2 className="mb-1 text-sm font-semibold text-muted-foreground">{position} · {items.length}</h2>
          <ul className="divide-y rounded-lg border">
            {items.map((t) => <TechniqueRow key={t.id ?? t.nameKo} technique={t} practiced={isPracticed(t)} noted={notedNames.has(t.nameKo)} showLevel={!level || query.trim() !== ""} />)}
          </ul>
        </section>
      ))}
      {techniques && groups.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {emptyMessage({ onlyFavorites, favoriteCount: favorites.length, onlyNew, onlyNoted, noteCount: notedNames.size, query })}
        </p>
      )}
    </div>
  );
}
