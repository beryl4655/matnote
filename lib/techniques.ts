import type { Technique } from "@/lib/db";
import type { TechniqueIndexEntry } from "@/lib/techniqueIndex";
import { matchesText } from "./hangul.ts";

export { toChoseong } from "./hangul.ts";

// 기록 화면·기술 사전의 포지션 분류 순서. 기본 기술은 data/techniques.json(교본)에서 만든다.
export const TECHNIQUE_POSITIONS = ["스탠딩", "가드", "하프가드", "패스", "사이드", "마운트", "백", "터틀", "레그락", "이스케이프"];

export function toDefaultTechniques(guides: Pick<TechniqueIndexEntry, "nameKo" | "nameEn" | "position">[]): Technique[] {
  return guides.map(({ nameKo, nameEn, position }) => ({ nameKo, nameEn, position, isCustom: false }));
}

// 앱 업데이트·백업 복원 때 기존 기술(id·기록 연결)은 그대로 두고, 없는 기본 기술만 더한다. 이름으로 비교한다.
// 기록 화면 빠른 선택이 비어 있을 때 먼저 보여 줄 흰띠 기본기 (교본 이름과 같아야 한다 — techniques.check.ts가 확인).
export const STARTER_TECHNIQUES = ["암바", "트라이앵글 초크", "기무라", "리어 네이키드 초크", "시저 스윕", "힙 범프 스윕", "새우빼기 (쉬림프)", "브릿지 앤 롤"];

export function missingDefaults(existing: Technique[], defaults: Technique[]): Technique[] {
  const names = new Set(existing.map((t) => t.nameKo));
  return defaults.filter((t) => !names.has(t.nameKo));
}

// 한글·영문 이름 검색 + 초성 검색("ㅇㅂ" → 암바). 띄어쓰기는 무시한다.
export function matchesTechnique(t: Pick<Technique, "nameKo" | "nameEn">, query: string): boolean {
  return matchesText(t.nameKo, query) || matchesText(t.nameEn ?? "", query);
}

// 배우기 > 기술 사전: 이름·초성(그리고 내 메모 내용)으로 찾고 포지션별로 묶는다. 사용자가 만든 포지션은 기본 포지션 뒤에 붙인다.
export function groupTechniques(techniques: Technique[], query: string, notes?: Map<string, string>): { position: string; items: Technique[] }[] {
  const hit = (t: Technique) => matchesTechnique(t, query) || matchesText(notes?.get(t.nameKo) ?? "", query);
  const positions = [...new Set([...TECHNIQUE_POSITIONS, ...techniques.map((t) => t.position)])];
  return positions
    .map((position) => ({ position, items: techniques.filter((t) => t.position === position && hit(t)) }))
    .filter((g) => g.items.length > 0);
}

// 기술 화면의 이전·다음: 같은 포지션 안에서 교본 순서대로 이어 본다.
export function siblingTechniques<T extends { nameKo: string; position: string }>(entries: T[], nameKo: string): { prev?: T; next?: T } {
  const current = entries.find((e) => e.nameKo === nameKo);
  if (!current) return {};
  const same = entries.filter((e) => e.position === current.position);
  const i = same.indexOf(current);
  return { prev: same[i - 1], next: same[i + 1] };
}
