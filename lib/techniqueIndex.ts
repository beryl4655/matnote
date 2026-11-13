import type { TechniqueGuide } from "@/lib/techniqueGuide";
import index from "@/data/techniqueIndex.json";

// 기술 이름·분류만 담은 가벼운 색인. 교본 전체(data/techniques.json)는 기술 상세 화면에서만 불러온다.
export type TechniqueIndexEntry = Pick<TechniqueGuide, "nameKo" | "nameEn" | "position" | "startPosition" | "type" | "level" | "image">;
export const TECHNIQUE_INDEX = index as TechniqueIndexEntry[];

export const techniqueHref = (nameKo: string) => `/learn/technique/?name=${encodeURIComponent(nameKo)}`;
