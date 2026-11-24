import { SETTINGS_ID, db } from "@/lib/db";
import type { OpenMat } from "@/lib/openMats";
import { toggleFavorite } from "@/lib/favorites";
import { MAX_REST_WEEKS, MY_DOJO_MAX, MY_DOJO_MEMO_MAX, MY_DOJO_NAME_MAX } from "@/lib/constants";

// 설정 읽기·즐겨찾기 저장. 백업 검증(zod)과 분리해 기술·도장 화면이 무거워지지 않게 한다.
export async function loadSettings() {
  return (await db.settings.get(SETTINGS_ID)) ?? null;
}

// 첫 행동(기록하기)을 막지 않도록 벨트를 묻지 않고 기본값(흰띠 0그랄)으로 시작한다. 설정에서 바꿀 수 있다.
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
// 처음 쓰는 사람은 설정 행이 아직 없으므로 먼저 만든 뒤 저장한다 (없으면 update가 아무것도 하지 않아 입력이 사라짐).
export async function saveGoals(goals: Goals) {
  await ensureSettings();
  await db.settings.update(SETTINGS_ID, goals);
}

// 내 도장: 사용자가 직접 적은 이름·메모만 이 기기에 저장한다.
// 앱은 도장 목록을 갖지 않는다 — 남이 만든 목록을 옮기면 권리 문제가 생길 수 있어서.
// 같은 이름은 한 번만 적는다 (똑같은 항목이 둘이면 지울 때 함께 지워질 수 있어서).
export async function addMyDojo(name: string, memo: string, openMat?: OpenMat): Promise<"added" | "duplicate" | "full"> {
  await ensureSettings();
  return db.transaction("rw", db.settings, async () => {
    const existing = await loadSettings();
    const list = existing?.myDojos ?? [];
    const entry = { name: name.trim().slice(0, MY_DOJO_NAME_MAX), memo: memo.trim().slice(0, MY_DOJO_MEMO_MAX) || undefined, openMat: openMat?.days.length ? openMat : undefined };
    if (list.some((d) => d.name === entry.name)) return "duplicate";
    if (!existing || list.length >= MY_DOJO_MAX) return "full";
    await db.settings.put({ ...existing, myDojos: [...list, entry] });
    return "added";
  });
}

// 번호가 아니라 내용으로 지운다: 삭제를 빠르게 두 번 눌러도 다음 도장이 대신 지워지지 않게.
export async function removeMyDojo(target: { name: string; memo?: string }) {
  await db.transaction("rw", db.settings, async () => {
    const existing = await loadSettings();
    if (!existing?.myDojos) return;
    const index = existing.myDojos.findIndex((d) => d.name === target.name && d.memo === target.memo);
    if (index < 0) return;
    await db.settings.put({ ...existing, myDojos: existing.myDojos.filter((_, i) => i !== index) });
  });
}

// 이번 주를 쉬는 주로 표시하거나 해제한다 (부상·휴식). 읽고 쓰기를 한 트랜잭션으로.
export async function toggleRestWeek(week: string) {
  await ensureSettings();
  await db.transaction("rw", db.settings, async () => {
    const existing = await loadSettings();
    if (!existing) return;
    const list = existing.restWeeks ?? [];
    const next = list.includes(week) ? list.filter((w) => w !== week) : [...list, week].slice(-MAX_REST_WEEKS);
    await db.settings.put({ ...existing, restWeeks: next });
  });
}

export type FavoriteKind = "favoriteTechniques" | "favoriteDojos" | "favoriteCompetitions";

// 즐겨찾기는 이 기기에만 저장되고 백업 파일에 함께 들어간다. 프로필(벨트)을 아직 안 정했으면 저장할 곳이 없어 무시한다.
// 바뀐 뒤 켜져 있으면 true (빠르게 두 번 눌러도 안내 문구가 실제 상태와 맞게)
export async function toggleFavoriteItem(kind: FavoriteKind, value: string): Promise<boolean> {
  // 홈을 거치지 않고 대회·기술 화면으로 바로 온 첫 사용자는 설정 행이 없다 — 먼저 만들어야 ★가 저장된다.
  await ensureSettings();
  // 읽고 쓰기를 한 트랜잭션으로: ★를 빠르게 두 번 눌러도, 다른 설정 저장과 겹쳐도 값을 덮어쓰지 않는다.
  return db.transaction("rw", db.settings, async () => {
    const existing = await loadSettings();
    if (!existing) return false;
    const next = toggleFavorite(existing[kind], value);
    await db.settings.put({ ...existing, [kind]: next });
    return next.includes(value);
  });
}
