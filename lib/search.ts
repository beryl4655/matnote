// 통합 검색의 순서 정하기. DB 없이 node로 점검된다 (lib/search.check.ts).
import { matchIndex, normalizeForSearch } from "./hangul.ts";

const FIELD_WEIGHT = 1000;
const EXACT = -1;

// 여러 칸(예: 한글 이름, 영어 이름) 중 하나라도 맞으면 남기고, 잘 맞는 것부터 위로 올린다.
// 이름이 검색어와 똑같음 → 이름 앞부분이 맞음 → 이름 중간이 맞음 → 뒤쪽 칸(영어 이름 등)이 맞음 순서.
export function rankByMatch<T>(items: T[], fields: (item: T) => (string | undefined)[], query: string): T[] {
  const q = normalizeForSearch(query);
  const scored: { item: T; score: number; order: number }[] = [];
  items.forEach((item, order) => {
    let best = Infinity;
    fields(item).forEach((text, i) => {
      if (!text) return;
      if (normalizeForSearch(text) === q) { best = Math.min(best, EXACT); return; }
      const at = matchIndex(text, query);
      if (at >= 0) best = Math.min(best, i * FIELD_WEIGHT + at);
    });
    if (best !== Infinity) scored.push({ item, score: best, order });
  });
  return scored.sort((a, b) => a.score - b.score || a.order - b.order).map((s) => s.item);
}
