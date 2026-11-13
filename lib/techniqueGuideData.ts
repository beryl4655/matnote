import type { TechniqueGuide } from "@/lib/techniqueGuide";
import data from "@/data/techniques.json";

// 공개 자료(출처는 각 항목 sources)를 확인해 직접 쓴 교본. 앱에 함께 들어가므로 외부 통신이 없다.
export const TECHNIQUE_GUIDES = data as TechniqueGuide[];
