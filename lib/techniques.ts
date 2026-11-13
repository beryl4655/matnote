import type { Technique } from "@/lib/db";
import type { TechniqueIndexEntry } from "@/lib/techniqueIndex";

// 기록 화면·기술 사전의 포지션 분류 순서. 기본 기술은 data/techniques.json(교본)에서 만든다.
export const TECHNIQUE_POSITIONS = ["스탠딩", "가드", "하프가드", "패스", "사이드", "마운트", "백", "터틀", "레그락", "이스케이프"];

export function toDefaultTechniques(guides: Pick<TechniqueIndexEntry, "nameKo" | "nameEn" | "position">[]): Technique[] {
  return guides.map(({ nameKo, nameEn, position }) => ({ nameKo, nameEn, position, isCustom: false }));
}

// 앱 업데이트·백업 복원 때 기존 기술(id·기록 연결)은 그대로 두고, 없는 기본 기술만 더한다. 이름으로 비교한다.
export function missingDefaults(existing: Technique[], defaults: Technique[]): Technique[] {
  const names = new Set(existing.map((t) => t.nameKo));
  return defaults.filter((t) => !names.has(t.nameKo));
}

// 배우기 > 기술 사전: 한글·영문 이름으로 찾고 포지션별로 묶는다. 사용자가 만든 포지션은 기본 포지션 뒤에 붙인다.
export function groupTechniques(techniques: Technique[], query: string): { position: string; items: Technique[] }[] {
  const q = query.trim().toLowerCase();
  const hit = (t: Technique) => !q || t.nameKo.toLowerCase().includes(q) || (t.nameEn ?? "").toLowerCase().includes(q);
  const positions = [...new Set([...TECHNIQUE_POSITIONS, ...techniques.map((t) => t.position)])];
  return positions
    .map((position) => ({ position, items: techniques.filter((t) => t.position === position && hit(t)) }))
    .filter((g) => g.items.length > 0);
}
