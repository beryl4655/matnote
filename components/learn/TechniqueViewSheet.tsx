"use client";

import { LEVELS } from "@/lib/techniqueGuide";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { cn } from "@/lib/utils";

export const LEVEL_FILTERS = ["", ...LEVELS] as const;
export type LevelFilter = (typeof LEVEL_FILTERS)[number];
const SHEET_ORDER: LevelFilter[] = [...LEVELS, ""]; // 시트에선 "전체"를 맨 뒤에
export const levelLabel =(l: LevelFilter) => (l ? l.replace(" 이상", "+") : "전체");

export type ViewFilters = { level: LevelFilter; onlyFavorites: boolean; onlyNew: boolean; onlyNoted: boolean };

function Switch({ on, onChange, label, count }: { on: boolean; onChange: (v: boolean) => void; label: string; count?: number }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-12 w-full items-center gap-2 border-b text-[15px]">
      <span className="flex-1 text-left">{label}</span>
      {count !== undefined && <span className="text-sm text-muted-foreground">{count}</span>}
      <span aria-hidden className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", on ? "bg-emerald-600" : "bg-muted-foreground/45")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]", on ? "left-[18px]" : "left-0.5")} />
      </span>
    </button>
  );
}

// 띠 고르기와 골라 보기(즐겨찾기·안 해본·메모)를 시트 하나에 모은다 — 목록 위에 버튼 줄을 두 개 두지 않으려고.
// 바꾸는 즉시 목록에 반영되고, "보기"는 닫기만 한다.
export function TechniqueViewSheet({ open, onClose, filters, onChange, favoriteCount, noteCount }: {
  open: boolean; onClose: () => void; filters: ViewFilters; onChange: (f: ViewFilters) => void; favoriteCount: number; noteCount: number;
}) {
  const set = (patch: Partial<ViewFilters>) => onChange({ ...filters, ...patch });
  return (
    <BottomSheet open={open} onClose={onClose} label="기술 보기 설정">
      <h2 tabIndex={-1} autoFocus className="text-sm text-muted-foreground outline-none">띠</h2>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {SHEET_ORDER.map((l) => (
          <button key={l || "all"} type="button" aria-pressed={filters.level === l} onClick={() => set({ level: l })}
            className={cn("min-h-11 rounded-xl border text-sm", filters.level === l && "border-foreground bg-foreground font-semibold text-background")}>
            {levelLabel(l)}
          </button>
        ))}
      </div>
      <h2 className="mb-1 mt-5 text-sm text-muted-foreground">골라 보기</h2>
      <Switch label="★ 즐겨찾기만" count={favoriteCount} on={filters.onlyFavorites} onChange={(v) => set({ onlyFavorites: v })} />
      <Switch label="안 해본 기술만" on={filters.onlyNew} onChange={(v) => set({ onlyNew: v })} />
      <Switch label="📝 메모한 기술만" count={noteCount} on={filters.onlyNoted} onChange={(v) => set({ onlyNoted: v })} />
      <button type="button" onClick={onClose} className="mt-5 min-h-12 w-full rounded-xl bg-foreground font-semibold text-background">보기</button>
    </BottomSheet>
  );
}
