// 배우기 > 기술 교본 데이터 형식. 내용은 data/techniques.json (공개 자료 확인 후 직접 작성, 출처 포함).
export const START_POSITIONS = {
  standing: { label: "스탠딩" },
  "closed-guard": { label: "클로즈드 가드" },
  "open-guard": { label: "오픈 가드" },
  "butterfly-guard": { label: "버터플라이 가드" },
  "dlr-guard": { label: "데라히바·X 가드 계열" },
  "half-guard": { label: "하프 가드" },
  "guard-top": { label: "가드 위 (패스 시작)" },
  "side-control": { label: "사이드 컨트롤" },
  mount: { label: "마운트" },
  "knee-on-belly": { label: "니 온 벨리" },
  "north-south": { label: "노스 사우스" },
  "back-control": { label: "백 컨트롤" },
  turtle: { label: "터틀" },
  "leg-entanglement": { label: "다리 얽힘 (애시가라미 등)" },
} as const;

export type StartPosition = keyof typeof START_POSITIONS;
export const TECHNIQUE_TYPES = ["서브미션", "스윕", "패스", "테이크다운", "이스케이프", "컨트롤", "기본 동작"] as const;
export const LEVELS = ["흰띠", "파란띠", "보라띠 이상"] as const;
export const GI_OPTIONS = ["도복", "노기", "둘 다"] as const;

export interface TechniqueGuide {
  nameKo: string;
  nameEn: string;
  position: string;
  startPosition: StartPosition;
  type: (typeof TECHNIQUE_TYPES)[number];
  level: (typeof LEVELS)[number];
  gi: (typeof GI_OPTIONS)[number];
  summary: string;
  steps: string[];
  keyPoints: string[];
  mistakes: string[];
  related: string[];
  sources: string[];
  image?: string; // public/techniques/<image>.webp, 핵심 장면 그림 (점검 통과한 기술만)
}

export function guideByName(guides: TechniqueGuide[], nameKo: string): TechniqueGuide | undefined {
  return guides.find((g) => g.nameKo === nameKo);
}
