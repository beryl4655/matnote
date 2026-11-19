// 나와 잘 맞는 기술: 기록에 남긴 "잘 됨/어려웠음", 그 기술을 한 날의 만족도, 스파링 성공·허용을 기술별로 모은다.
// 같은 기술을 FIT_MIN_SESSIONS번 이상 기록해야 보여 준다 (한두 번으로 결론 내지 않게).
import type { SparringEvent, TrainingSession } from "./db";

export const FIT_MIN_SESSIONS = 3;
const LIST_LIMIT = 3;

export interface FitRow {
  techniqueId: number;
  sessions: number;
  good: number;
  hard: number;
  avgSatisfaction?: number; // 만족도를 남긴 날만 평균
  won: number;
  lost: number;
}

// existingIds: 지금 있는 기술 번호 (지워진 기술은 뺀다). 주지 않으면 모두 센다.
export function techniqueFit(sessions: Pick<TrainingSession, "techniqueIds" | "satisfaction" | "goodTechniqueIds" | "hardTechniqueIds">[], events: Pick<SparringEvent, "techniqueId" | "result">[], existingIds?: Set<number>) {
  const rows = new Map<number, FitRow & { satSum: number; satCount: number }>();
  const row = (id: number) => {
    if (!rows.has(id)) rows.set(id, { techniqueId: id, sessions: 0, good: 0, hard: 0, won: 0, lost: 0, satSum: 0, satCount: 0 });
    return rows.get(id)!;
  };
  for (const s of sessions) {
    for (const id of s.techniqueIds) {
      if (existingIds && !existingIds.has(id)) continue;
      const r = row(id);
      r.sessions += 1;
      if (s.goodTechniqueIds?.includes(id)) r.good += 1;
      if (s.hardTechniqueIds?.includes(id)) r.hard += 1;
      if (s.satisfaction) { r.satSum += s.satisfaction; r.satCount += 1; }
    }
  }
  for (const e of events) {
    const r = rows.get(e.techniqueId);
    if (!r) continue; // 기록에 체크하지 않고 스파링에만 나온 기술은 연습 횟수가 없어 제외
    if (e.result === "tapped") r.won += 1; else r.lost += 1;
  }
  const all: FitRow[] = [...rows.values()]
    .filter((r) => r.sessions >= FIT_MIN_SESSIONS)
    .map(({ satSum, satCount, ...r }) => ({ ...r, avgSatisfaction: satCount ? satSum / satCount : undefined }));
  const rate = (n: number, r: FitRow) => n / r.sessions;
  const NEUTRAL = 3; // 만족도를 남기지 않은 기술은 가운데 점수로 본다 (같은 비율일 때 불리하거나 유리하지 않게)
  const bySat = (a: FitRow, b: FitRow) => (b.avgSatisfaction ?? NEUTRAL) - (a.avgSatisfaction ?? NEUTRAL);
  const good = all.filter((r) => r.good > r.hard).sort((a, b) => rate(b.good, b) - rate(a.good, a) || bySat(a, b)).slice(0, LIST_LIMIT);
  // 잘 됨과 어려웠음이 같으면 어느 쪽에도 넣지 않는다.
  const hard = all.filter((r) => r.hard > r.good).sort((a, b) => rate(b.hard, b) - rate(a.hard, a) || bySat(b, a)).slice(0, LIST_LIMIT);
  return { good, hard, hasEnough: all.length > 0, anyMarked: all.some((r) => r.good + r.hard > 0) };
}
