// 런타임 import가 없는 공용 상수. node로 바로 실행하는 점검 파일에서도 불러올 수 있다.
export const BELTS = ["white", "blue", "purple", "brown", "black"] as const;
export const SESSION_TYPES = ["class", "open_mat", "drill"] as const;
export const SPARRING_RESULTS = ["tapped", "got_tapped"] as const;
export const MAX_STRIPES = 4;
export const SESSION_TYPE_LABELS: Record<(typeof SESSION_TYPES)[number], string> = { class: "수업", open_mat: "오픈매트", drill: "드릴" };
export const RESULT_LABELS: Record<(typeof SPARRING_RESULTS)[number], string> = { tapped: "내가 성공", got_tapped: "내가 허용" };
export const BELT_LABELS: Record<(typeof BELTS)[number], string> = { white: "화이트", blue: "블루", purple: "퍼플", brown: "브라운", black: "블랙" };
export const MAX_WEEKLY_GOAL = 7;
export const TECHNIQUE_NOTE_MAX_LENGTH = 2000;
// 이름이 바뀐 기술은 두 이름의 메모를 합치므로 저장된 메모는 이 길이까지 될 수 있다 (백업 검증용). 입력 칸은 위 제한을 그대로 쓴다.
export const TECHNIQUE_NOTE_STORED_MAX_LENGTH = TECHNIQUE_NOTE_MAX_LENGTH * 2 + 2;
// 내 도장: 사용자가 직접 적는 이름·메모 (앱은 도장 목록을 갖지 않는다)
export const MY_DOJO_NAME_MAX = 40;
export const MY_DOJO_MEMO_MAX = 100;
export const MY_DOJO_MAX = 30;
export const MAX_REST_WEEKS = 520; // 쉬는 주 기록 최대 (10년)
