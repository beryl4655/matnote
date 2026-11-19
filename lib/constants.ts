// 런타임 import가 없는 공용 상수. node로 바로 실행하는 점검 파일에서도 불러올 수 있다.
export const BELTS = ["white", "blue", "purple", "brown", "black"] as const;
export const SESSION_TYPES = ["class", "open_mat", "drill"] as const;
export const SPARRING_RESULTS = ["tapped", "got_tapped"] as const;
export const MAX_STRIPES = 4;
export const SESSION_TYPE_LABELS: Record<(typeof SESSION_TYPES)[number], string> = { class: "수업", open_mat: "오픈매트", drill: "드릴" };
export const RESULT_LABELS: Record<(typeof SPARRING_RESULTS)[number], string> = { tapped: "성공 (상대가 탭)", got_tapped: "당함 (내가 탭)" };
export const BELT_LABELS: Record<(typeof BELTS)[number], string> = { white: "흰띠", blue: "파란띠", purple: "보라띠", brown: "갈색띠", black: "검은띠" };
export const MAX_WEEKLY_GOAL = 7;
export const TECHNIQUE_NOTE_MAX_LENGTH = 2000;
export const SATISFACTION_MAX = 5; // 수련 만족도 1~5
// 내 도장: 사용자가 직접 적는 이름·메모 (앱은 도장 목록을 갖지 않는다)
export const MY_DOJO_NAME_MAX = 40;
export const MY_DOJO_MEMO_MAX = 100;
export const MY_DOJO_MAX = 30;
export const MAX_REST_WEEKS = 520; // 쉬는 주 기록 최대 (10년)
