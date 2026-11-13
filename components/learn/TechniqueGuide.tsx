"use client";

import { useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type Technique } from "@/lib/db";
import { groupTechniques } from "@/lib/techniques";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { LEVELS } from "@/lib/techniqueGuide";
import { useFavorites } from "@/components/FavoriteButton";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function TechniqueRow({ technique, practiced }: { technique: Technique; practiced: boolean }) {
  const guide = TECHNIQUE_INDEX.find((g) => g.nameKo === technique.nameKo);
  return (
    <li>
      <Link href={techniqueHref(technique.nameKo)} className="flex min-h-13 items-center justify-between gap-2 px-3 py-2 active:bg-muted">
        <span className="min-w-0">
          <span className="block">{technique.nameKo}{practiced && <span className="ml-1.5 inline-block whitespace-nowrap text-xs font-medium text-emerald-700">✓ 연습함</span>}</span>
          {technique.nameEn && <span className="block text-xs text-muted-foreground">{technique.nameEn}</span>}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">{guide ? `${guide.type} · ${guide.level}` : "직접 추가"} ›</span>
      </Link>
    </li>
  );
}

// 기록할 때 쓰는 기술 목록(사용자가 추가한 기술 포함)을 보여 주고, 누르면 단계별 교본으로 간다.
const LEVEL_FILTERS = ["", ...LEVELS] as const;
type LevelFilter = (typeof LEVEL_FILTERS)[number];
const levelOf = (nameKo: string) => TECHNIQUE_INDEX.find((g) => g.nameKo === nameKo)?.level;

function FilterChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("min-h-10 rounded-full border px-3.5 text-sm", on ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
      {children}
    </button>
  );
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
      {done === 0 && <p className="mt-1.5 text-xs text-muted-foreground">수련 기록에 기술을 체크하면 ✓ 표시와 진도가 쌓입니다.</p>}
    </div>
  );
}

export function TechniqueGuide() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<LevelFilter>("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const techniques = useLiveQuery(() => db.techniques.toArray());
  const favorites = useFavorites("favoriteTechniques") ?? [];
  // 수련 기록에 한 번이라도 체크한 기술 (techniqueIds 다중 색인의 고유값).
  const practicedIds = new Set(useLiveQuery(() => db.sessions.orderBy("techniqueIds").uniqueKeys() as Promise<number[]>) ?? []);
  const isPracticed = (t: Technique) => t.id !== undefined && practicedIds.has(t.id);
  const inLevel = (techniques ?? []).filter((t) => !level || levelOf(t.nameKo) === level);
  const visible = inLevel.filter((t) => (!onlyFavorites || favorites.includes(t.nameKo)) && (!onlyNew || !isPracticed(t)));
  const groups = groupTechniques(visible, query);

  return (
    <div className="space-y-4">
      <Input type="search" placeholder={`기술 이름 검색 (한글·영어, ${techniques?.length ?? 0}개)`} value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="flex flex-wrap gap-1.5">
        {LEVEL_FILTERS.map((l) => <FilterChip key={l || "all"} on={level === l} onClick={() => setLevel(l)}>{l || "전체 띠"}</FilterChip>)}
        <FilterChip on={onlyFavorites} onClick={() => setOnlyFavorites((v) => !v)}>★ 즐겨찾기 {favorites.length}</FilterChip>
        <FilterChip on={onlyNew} onClick={() => setOnlyNew((v) => !v)}>안 해본 기술</FilterChip>
      </div>
      {techniques && <Progress done={inLevel.filter(isPracticed).length} total={inLevel.length} label={level ? `${level} 기술` : "전체 기술"} />}
      {groups.map(({ position, items }) => (
        <section key={position}>
          <h2 className="mb-1 text-sm font-semibold text-muted-foreground">{position} · {items.length}</h2>
          <ul className="divide-y rounded-lg border">
            {items.map((t) => <TechniqueRow key={t.id ?? t.nameKo} technique={t} practiced={isPracticed(t)} />)}
          </ul>
        </section>
      ))}
      {techniques && groups.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {onlyFavorites && favorites.length === 0 ? "아직 즐겨찾기한 기술이 없습니다. 기술 화면의 ☆를 누르면 여기에 모입니다." : onlyNew && !query ? "이 띠의 기술을 모두 연습했습니다!" : "찾는 기술이 없습니다."}
        </p>
      )}
    </div>
  );
}
