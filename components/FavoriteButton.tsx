"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { type FavoriteKind, loadSettings, toggleFavoriteItem } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { showToast } from "@/components/Toast";

// 별 색만 바뀌면 눌렸는지 놓치기 쉬워 어디에 모이는지 짧게 알려 준다.
const TOAST_PLACE: Record<FavoriteKind, string> = { favoriteTechniques: "즐겨찾기", favoriteDojos: "즐겨찾는 도장", favoriteCompetitions: "관심 대회" };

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
      onClick={async () => {
        const nowOn = await toggleFavoriteItem(kind, value);
        showToast(nowOn ? `${TOAST_PLACE[kind]}에 넣었어요` : `${TOAST_PLACE[kind]}에서 뺐어요`);
      }}
      className={cn("flex size-11 shrink-0 items-center justify-center rounded-full text-2xl", on ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}
    >
      {on ? "★" : "☆"}
    </button>
  );
}
