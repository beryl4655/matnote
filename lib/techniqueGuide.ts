// 배우기 > 기술 교본 데이터 형식. 내용은 data/techniques.json (공개 자료 확인 후 직접 작성, 출처 포함).
export const START_POSITIONS = {
  standing: { label: "스탠딩", caption: "서로 선 채로 맞잡은 자세" },
  "closed-guard": { label: "클로즈드 가드", caption: "내가 아래에 누워 두 다리로 상대 허리를 감고 발목을 잠근 자세" },
  "open-guard": { label: "오픈 가드", caption: "내가 아래에서 발로 상대 팔·엉덩이를 밀거나 걸어 거리를 조절하는 자세" },
  "butterfly-guard": { label: "버터플라이 가드", caption: "내가 앉아서 두 발등을 상대 허벅지 안쪽에 걸어 둔 자세" },
  "dlr-guard": { label: "데라히바·X 가드 계열", caption: "상대가 서 있고, 내가 아래에서 다리로 상대 다리를 감아 잡은 자세" },
  "half-guard": { label: "하프 가드", caption: "내가 아래에서 두 다리로 상대 다리 하나만 감싼 자세" },
  "guard-top": { label: "가드 위 (패스 시작)", caption: "상대가 가드를 잡고 누워 있고, 내가 위에서 다리를 넘어가려는 자세" },
  "side-control": { label: "사이드 컨트롤", caption: "내가 위에서 상대 옆으로 가슴을 붙여 누르는 자세" },
  mount: { label: "마운트", caption: "내가 상대 배 위에 올라타 무릎을 바닥에 댄 자세" },
  "knee-on-belly": { label: "니 온 벨리", caption: "내가 한쪽 무릎으로 상대 배를 누르고 반대 다리는 펴서 버티는 자세" },
  "north-south": { label: "노스 사우스", caption: "내가 상대 머리 쪽에서 가슴을 맞대고 반대 방향으로 엎드린 자세" },
  "back-control": { label: "백 컨트롤", caption: "내가 상대 등 뒤에 붙어 두 발(훅)을 상대 허벅지 안쪽에 건 자세" },
  turtle: { label: "터틀", caption: "상대가 무릎·팔꿈치를 모으고 거북이처럼 웅크린 자세, 내가 위나 옆" },
  "leg-entanglement": { label: "다리 얽힘 (애시가라미 등)", caption: "서로 다리를 얽어 내가 상대 다리 하나를 두 다리로 감싼 자세" },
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
}

export function guideByName(guides: TechniqueGuide[], nameKo: string): TechniqueGuide | undefined {
  return guides.find((g) => g.nameKo === nameKo);
}
