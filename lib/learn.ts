// 배우기 메뉴 내용. 국제주짓수연맹(IBJJF) 공개 규정을 요약한 것이며, 국내 대회·도장 기준은 다를 수 있다.
export const LEARN_SOURCE_NOTE = "국제주짓수연맹(IBJJF) 규정을 쉽게 요약한 것입니다. 대회마다 규칙이 다를 수 있으니 출전 전에는 꼭 대회 요강을 확인하세요.";

export interface BeltStep {
  belt: string;
  minAge: string;
  minTime: string;
  minMonthsToNext?: number; // 다음 띠까지 최소 개월 (IBJJF)
}

// 성인 띠 순서와 최소 나이·다음 띠까지 최소 수련 기간 (IBJJF 승급 기준)
export const ADULT_BELTS: BeltStep[] = [
  { belt: "흰띠", minAge: "나이 제한 없음", minTime: "기간 기준 없음 (관장님 판단)" },
  { belt: "파란띠", minAge: "만 16세 이상", minTime: "2년 이상", minMonthsToNext: 24 },
  { belt: "보라띠", minAge: "만 16세 이상", minTime: "1년 6개월 이상", minMonthsToNext: 18 },
  { belt: "갈색띠", minAge: "만 18세 이상", minTime: "1년 이상", minMonthsToNext: 12 },
  { belt: "검은띠", minAge: "만 19세 이상", minTime: "검은띠 이후는 단(디그리)으로 올라갑니다" },
];

export const BELT_TIPS = [
  "띠마다 그랄(줄)을 최대 4개까지 받고, 4그랄 다음이 다음 띠입니다.",
  "그랄·승급 시기는 정해진 시험보다 관장님 판단으로 정해지는 경우가 많습니다.",
  "만 15세 이하는 회색·노랑·주황·초록 띠의 어린이 띠 체계를 따릅니다.",
];

export interface ScoreItem {
  name: string;
  points: number;
  description: string;
}

// 점수는 해당 자세를 3초 이상 유지해야 인정된다.
export const SCORES: ScoreItem[] = [
  { name: "테이크다운", points: 2, description: "선 자세에서 상대를 넘어뜨려 위에서 자리 잡기" },
  { name: "스윕", points: 2, description: "가드(아래)에서 상대를 뒤집어 위로 올라가기" },
  { name: "니 온 벨리", points: 2, description: "무릎으로 상대 배·가슴을 누르고 버티기" },
  { name: "가드 패스", points: 3, description: "상대 다리를 넘어 옆이나 위에서 누르기" },
  { name: "마운트", points: 4, description: "상대 몸통 위에 올라타 앉기" },
  { name: "백 컨트롤", points: 4, description: "상대 등 뒤에서 두 발을 걸어 잡기" },
];

export const WIN_ORDER = [
  "서브미션(탭)으로 이기면 점수와 관계없이 바로 승리",
  "점수가 많은 쪽",
  "점수가 같으면 어드밴티지(거의 점수가 될 뻔한 동작)가 많은 쪽",
  "그것도 같으면 페널티가 적은 쪽",
  "모두 같으면 심판 판정",
];

// 성인부 경기 시간 (분)
export const MATCH_MINUTES: { belt: string; minutes: number }[] = [
  { belt: "흰띠", minutes: 5 },
  { belt: "파란띠", minutes: 6 },
  { belt: "보라띠", minutes: 7 },
  { belt: "갈색띠", minutes: 8 },
  { belt: "검은띠", minutes: 10 },
];

export const RULE_TIPS = [
  "점수는 자세를 3초 이상 유지해야 인정됩니다.",
  "쓸 수 있는 기술(특히 다리 관절기)은 띠와 나이에 따라 제한됩니다.",
  "소극적인 경기, 도복 소매·바지 안쪽 잡기 등은 페널티를 받습니다.",
];
