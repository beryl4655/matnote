// 내가 배운 기술 체크리스트: 기록에 체크한 기술을 자세별로 묶고, 연습 횟수·마지막 연습일·잘 됨/어려웠음을 붙인다.
// 마지막 연습이 STALE_DAYS일 넘으면 "다시 볼 때"로 표시한다.
import type { Technique, TrainingSession } from "./db";
import { TECHNIQUE_POSITIONS } from "./techniques.ts";

export const STALE_DAYS = 30;
const MS_PER_DAY = 86_400_000;

export interface LearnedItem {
  id: number;
  name: string;
  count: number;
  lastDate: string;
  good: number;
  hard: number;
  stale: boolean;
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / MS_PER_DAY);

export function learnedTechniques(sessions: Pick<TrainingSession, "date" | "techniqueIds" | "goodTechniqueIds" | "hardTechniqueIds">[], techniques: Pick<Technique, "id" | "nameKo" | "position">[], today: string) {
  const items = new Map<number, LearnedItem>();
  for (const s of sessions) {
    for (const id of s.techniqueIds) {
      const t = techniques.find((x) => x.id === id);
      if (!t) continue; // 지워진 기술
      const it = items.get(id) ?? { id, name: t.nameKo, count: 0, lastDate: s.date, good: 0, hard: 0, stale: false };
      it.count += 1;
      if (s.date > it.lastDate) it.lastDate = s.date;
      if (s.goodTechniqueIds?.includes(id)) it.good += 1;
      if (s.hardTechniqueIds?.includes(id)) it.hard += 1;
      items.set(id, it);
    }
  }
  const all = [...items.values()].map((it) => ({ ...it, stale: daysBetween(it.lastDate, today) > STALE_DAYS }));
  const positionOf = (id: number) => techniques.find((t) => t.id === id)?.position ?? "기타";
  const positions = [...new Set([...TECHNIQUE_POSITIONS, ...all.map((it) => positionOf(it.id))])];
  const groups = positions
    .map((position) => ({ position, items: all.filter((it) => positionOf(it.id) === position).sort((a, b) => b.lastDate.localeCompare(a.lastDate)) }))
    .filter((g) => g.items.length > 0);
  return { groups, total: all.length, stale: all.filter((it) => it.stale).length };
}
