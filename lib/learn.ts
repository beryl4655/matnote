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
  { belt: "검은띠", minAge: "만 19세 이상 (성인 갈색띠 세계챔피언은 만 18세부터)", minTime: "검은띠 이후는 단(디그리)으로 올라갑니다" },
];

export const BELT_TIPS = [
  "띠마다 그랄(줄)을 최대 4개까지 받고, 4그랄 다음이 다음 띠입니다.",
  "그랄·승급 시기는 정해진 시험보다 관장님 판단으로 정해지는 경우가 많습니다.",
  "만 4~15세는 회색·노랑·주황·초록 띠의 어린이 띠 체계를 따르고, 어린이 띠에는 최소 기간이 없습니다.",
  "최소 기간에는 예외가 있습니다. 예를 들어 성인 파랑·보라·갈색띠 세계챔피언은 그 띠의 최소 기간이 없고, 어린이 띠·16~17세 때 경력이 있으면 기간이 줄어들 수 있습니다. 자세한 기준은 IBJJF 승급 규정(2026년 6월판)을 확인하세요.",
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
  { title: "점프 가드 즉시 실격", detail: "15세 이하 부문(모든 띠)과 모든 나이의 화이트벨트는 선 상대에게 뛰어올라 클로즈드 가드를 잡으면 바로 실격이에요. 플라잉 트라이앵글·암바처럼 점프 가드로 시작하는 공격도 포함돼요." },
  { title: "스트레이트 풋락", detail: "16~17세(모든 띠)와 화이트벨트(성인~마스터)는 기술 자체가 금지돼요. 파란·보라띠(성인~마스터)는 공격받지 않는 발 쪽으로 몸을 돌리는 동작이 새로 허용돼요. 원래 쓸 수 없던 선수는 여전히 쓸 수 없어요." },
  { title: "서브미션 중 경기 중단 시 2점", detail: "서브미션을 걸고 있는 중에 두 선수 탓이 아닌 이유로 경기가 멈추고 룰북에 따로 정한 절차가 없으면, 둘 다 선 자세로 다시 시작하고 걸던 선수가 2점을 받아요." },
  { title: "바지를 잡은 채 상대가 가드를 당겨 매달릴 때", detail: "테이크다운 2점을 받으려면 상대를 등·옆·앉은 자세로 바닥에 닿게 해야 해요(예전의 3초 제한은 없어짐). 위에서 3초 버텨야 하는 기본 조건은 그대로예요." },
  { title: "둘이 동시에 가드를 당기면", detail: "20초 안에 둘 다 위로 올라가거나 점수를 내지 못하면, 심판이 경기를 멈추고 둘 다 페널티를 준 뒤 서서 다시 시작해요. 서브미션을 걸고 있거나 점수 직전이어도 멈춰요." },
  { title: "깃·띠를 잡고 다리를 감아 묶어 두기", detail: "상대 깃이나 띠를 잡고 내 다리를 감아 통제하는 자세에서는 20초 안에 자세를 발전시켜야 해요. 못 하면 의도와 관계없이 소극적 경기 페널티예요." },
  { title: "그 밖의 변경", detail: "고의로 다치게 하는 행동은 징계 실격될 수 있어요. 노기 복장 규정(화이트벨트 셔츠 색 등)이 바뀌고, 남자는 반바지 안에 압박 긴바지를 입을 수 있어요. 66세 이상 마스터 8 부문(경기 4분)이 생겨요." },
];
export const RULES_2027_UNCHANGED = "이번 변경 안내에는 점수표(2·2·2·3·4·4점)와 승패 정하는 순서, 성인부 경기 시간 변경이 없어요. 새 룰북 전문은 아직 공개 전이라(2026년 11월 기준), 출전 전에는 공식 안내를 꼭 확인하세요.";
