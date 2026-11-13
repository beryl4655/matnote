"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { useFavorites } from "@/components/FavoriteButton";

// 수련 기록에 한 번이라도 체크한 기술 이름 (techniqueIds 다중 색인의 고유값 → 이름).
async function loadPracticedNames() {
  const ids = (await db.sessions.orderBy("techniqueIds").uniqueKeys()) as number[];
  const techniques = await db.techniques.bulkGet(ids);
  return techniques.flatMap((t) => (t ? [t.nameKo] : []));
}

// 기술 목록에 붙일 표시: 즐겨찾기, 연습한 기술, 내 메모가 있는 기술.
export function useTechniqueMarks() {
  const favorites = useFavorites("favoriteTechniques") ?? [];
  const practicedNames = new Set(useLiveQuery(loadPracticedNames) ?? []);
  const notes = new Map((useLiveQuery(() => db.techniqueNotes.toArray()) ?? []).map((n) => [n.nameKo, n.text]));
  return { favorites, practicedNames, notedNames: new Set(notes.keys()), notes };
}

const BADGE = "ml-1.5 inline-block whitespace-nowrap text-xs font-medium";

export function MarkBadges({ practiced, noted }: { practiced: boolean; noted: boolean }) {
  return (
    <>
      {practiced && <span className={`${BADGE} text-emerald-700 dark:text-emerald-400`}>✓ 연습함</span>}
      {noted && <span className={`${BADGE} text-sky-700 dark:text-sky-400`}>📝 메모</span>}
    </>
  );
}
