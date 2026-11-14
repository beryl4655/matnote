import { SETTINGS_ID, db } from "@/lib/db";
import { toggleFavorite } from "@/lib/favorites";

// 설정 읽기·즐겨찾기 저장. 백업 검증(zod)과 분리해 기술·도장 화면이 무거워지지 않게 한다.
export async function loadSettings() {
  return (await db.settings.get(SETTINGS_ID)) ?? null;
}

// 첫 행동(기록하기)을 막지 않도록 벨트를 묻지 않고 기본값(화이트 0그랄)으로 시작한다. 설정에서 바꿀 수 있다.
export async function ensureSettings() {
  if (await db.settings.get(SETTINGS_ID)) return;
  try {
    await db.settings.add({ id: SETTINGS_ID, belt: "white", stripes: 0 });
  } catch (error) {
    // 동시에 두 번 불려 이미 있으면(ConstraintError) 괜찮다. 저장 공간 부족 등 다른 오류는 그대로 알린다.
    if ((error as { name?: string }).name !== "ConstraintError") throw error;
  }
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
  // 읽고 쓰기를 한 트랜잭션으로: ★를 빠르게 두 번 눌러도, 다른 설정 저장과 겹쳐도 값을 덮어쓰지 않는다.
  await db.transaction("rw", db.settings, async () => {
    const existing = await loadSettings();
    if (!existing) return;
    await db.settings.put({ ...existing, [kind]: toggleFavorite(existing[kind], value) });
  });
}
