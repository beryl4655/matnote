import { SETTINGS_ID, db } from "@/lib/db";
import { toggleFavorite } from "@/lib/favorites";

// 설정 읽기·즐겨찾기 저장. 백업 검증(zod)과 분리해 기술·도장 화면이 무거워지지 않게 한다.
export async function loadSettings() {
  return (await db.settings.get(SETTINGS_ID)) ?? null;
}

export type Goals = { promotedAt?: string; weeklyGoal?: number };

// 승급일·주간 목표 중 넘긴 항목만 바꾼다. 값이 undefined면 그 항목을 지운다.
// update는 그 항목만 바꿔서, 즐겨찾기·백업 시각 저장과 겹쳐도 서로 덮어쓰지 않는다.
export async function saveGoals(goals: Goals) {
  await db.settings.update(SETTINGS_ID, goals);
}

export type FavoriteKind = "favoriteTechniques" | "favoriteDojos" | "favoriteCompetitions";

// 즐겨찾기는 이 기기에만 저장되고 백업 파일에 함께 들어간다. 프로필(벨트)을 아직 안 정했으면 저장할 곳이 없어 무시한다.
export async function toggleFavoriteItem(kind: FavoriteKind, value: string) {
  const existing = await loadSettings();
  if (!existing) return;
  await db.settings.put({ ...existing, [kind]: toggleFavorite(existing[kind], value) });
}
