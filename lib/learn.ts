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

// IBJJF 2027 규정 변경 (2027년 1월 1일 시행). 공식 변경 안내를 보고 취미 수련생에게 중요한 것만 직접 다시 정리했다.
// 점수·경기 시간·승패 순서는 바뀌지 않는다. 새 룰북 전문은 아직 게시 전이라(2026-11 확인) 세부는 공식 안내를 따른다.
export const RULES_2027_URL = "https://ibjjf.com/rule-changes-2027";
export const RULES_2027_EFFECTIVE = "2027년 1월 1일";
export const RULE_CHANGES_2027: { title: string; detail: string }[] = [
  { title: "점프 가드 금지 확대", detail: "모든 화이트벨트와 어린 선수는 점프 가드(플라잉 트라이앵글·암바 포함)를 하면 바로 실격이에요. 어린 선수의 나이 기준은 공식 안내에서 확인하세요." },
  { title: "스트레이트 풋락", detail: "화이트벨트와 16~17세는 금지돼요. 파란·보라띠는 허용되고, 공격받지 않는 발 쪽으로 몸을 돌리는 동작도 허용돼요." },
  { title: "서브미션 중 경기 중단 시 2점", detail: "서브미션을 걸던 중 두 선수 탓이 아닌 이유로 경기가 멈추면, 걸던 선수가 2점을 받고 둘 다 선 자세에서 다시 시작해요." },
  { title: "매달린 클로즈드 가드 테이크다운", detail: "가드로 매달린 상대를 넘길 때의 시간 제한이 없어져요. 대신 상대가 등·옆·엉덩이로 바닥에 닿아야 하고, 위에서 3초 유지해야 점수예요." },
  { title: "가드 동시에 당기기", detail: "둘이 동시에 가드를 당기면 20초 안에 위로 올라가거나 점수를 내지 못할 때 둘 다 페널티예요." },
  { title: "클로즈드 가드에서 묶어 두기", detail: "깃·띠를 잡고 다리를 감아 묶어 두기만 하면 20초 안에 자세를 발전시켜야 하고, 못 하면 소극적 경기 페널티예요." },
];
export const RULES_2027_UNCHANGED = "점수(2·2·2·3·4·4점), 3초 유지, 성인부 경기 시간, 승패 정하는 순서는 그대로예요.";
