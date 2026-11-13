"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { type FavoriteKind, loadSettings, toggleFavoriteItem } from "@/lib/settings";
import { cn } from "@/lib/utils";

export function useFavorites(kind: FavoriteKind): string[] | undefined {
  const settings = useLiveQuery(loadSettings);
  if (settings === undefined) return undefined;
  return settings?.[kind] ?? [];
}

// 프로필을 정하기 전(설정 없음)에는 저장할 곳이 없으므로 버튼을 보여 주지 않는다.
export function FavoriteButton({ kind, value, label }: { kind: FavoriteKind; value: string; label: string }) {
  const settings = useLiveQuery(loadSettings);
  if (!settings) return null;
  const on = (settings[kind] ?? []).includes(value);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `${label} 즐겨찾기 해제` : `${label} 즐겨찾기`}
      onClick={() => toggleFavoriteItem(kind, value)}
      className={cn("flex size-11 shrink-0 items-center justify-center rounded-full text-2xl", on ? "text-amber-500" : "text-muted-foreground")}
    >
      {on ? "★" : "☆"}
    </button>
  );
}
