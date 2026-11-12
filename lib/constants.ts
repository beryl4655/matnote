// 런타임 import가 없는 공용 상수. node로 바로 실행하는 점검 파일에서도 불러올 수 있다.
export const BELTS = ["white", "blue", "purple", "brown", "black"] as const;
export const SESSION_TYPES = ["class", "open_mat", "drill"] as const;
export const SPARRING_RESULTS = ["tapped", "got_tapped"] as const;
export const MAX_STRIPES = 4;
