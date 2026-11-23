"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { type FavoriteKind, loadSettings, toggleFavoriteItem } from "@/lib/settings";
import { cn } from "@/lib/utils";

export function useFavorites(kind: FavoriteKind): string[] | undefined {
  const settings = useLiveQuery(loadSettings);
  if (settings === undefined) return undefined;
  return settings?.[kind] ?? [];
}

// 설정을 읽는 동안만 같은 크기 빈칸을 둬서 옆 글자가 밀리지 않게 한다. 설정이 아직 없으면(첫 사용자) 누를 때 만든다.
export function FavoriteButton({ kind, value, label }: { kind: FavoriteKind; value: string; label: string }) {
  const settings = useLiveQuery(loadSettings);
  if (settings === undefined) return <span aria-hidden className="size-11 shrink-0" />;
  const on = (settings?.[kind] ?? []).includes(value);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `${label} 즐겨찾기 해제` : `${label} 즐겨찾기`}
      onClick={() => toggleFavoriteItem(kind, value)}
      className={cn("flex size-11 shrink-0 items-center justify-center rounded-full text-2xl", on ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}
    >
      {on ? "★" : "☆"}
    </button>
  );
}
