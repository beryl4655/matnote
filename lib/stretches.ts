// 흰띠 첫걸음 > 기초 스트레칭. 방법·유지 시간은 각 출처(ACE·Harvard Health·NHS) 원문과 대조했다 (2026-11-18).
// 고칠 때도 출처를 먼저 읽고, 출처에 없는 내용(부상 예방 효과 등)은 넣지 않는다.
export interface Stretch {
  id: string;
  nameKo: string;
  area: string;
  why: string;
  steps: string[];
  hold: string;
  caution: string;
  sources: string[];
}

const HARVARD_EASY = "https://www.harvardhealth.org/staying-healthy/a-plan-for-easy-stretching";

export const STRETCHES: Stretch[] = [
  {
    id: "seated-butterfly-stretch",
    nameKo: "나비 스트레칭",
    area: "고관절·사타구니(허벅지 안쪽)",
    why: "가드에서 다리를 벌리고 무릎을 바깥으로 여는 자세가 많아 허벅지 안쪽의 유연성이 도움이 된다.",
    steps: [
      "바닥에 앉아 두 다리를 접어 몸 앞에 모으고, 상체를 세운 채 손으로 발목을 잡는다.",
      "배에 힘을 주고 숨을 내쉬며 엉덩이(고관절)부터 상체를 앞으로 숙인다.",
      "팔꿈치를 허벅지 안쪽에 대고 허벅지를 아래로 지그시 누른다.",
      "등은 곧게, 머리는 척추와 일직선으로 두고 허벅지 안쪽이 당기는 느낌을 확인한다.",
    ],
    hold: "15~30초 유지, 2~4번 반복",
    caution: "당기는 느낌까지만 누르고, 반동을 주거나 아플 때까지 밀지 않는다.",
    sources: ["https://www.acefitness.org/resources/everyone/exercise-library/216/seated-butterfly-stretch/"],
  },
  {
    id: "kneeling-hip-flexor-stretch",
    nameKo: "무릎 꿇고 골반 앞쪽 늘리기",
    area: "고관절 앞쪽(엉덩이 굽힘근)",
    why: "브릿지(업아)로 골반을 앞으로 밀어 올릴 때 골반 앞쪽이 쓰인다.",
    steps: [
      "왼쪽 무릎을 바닥에 대고, 오른발은 오른쪽 엉덩이 앞에 둔다.",
      "두 손을 오른 허벅지에 가볍게 얹고 상체를 곧게 세운다.",
      "배에 힘을 주어 골반을 수평으로 유지한 채 몸을 오른쪽 엉덩이 쪽으로 앞으로 기댄다.",
      "왼쪽 엉덩이에 힘을 주어 왼쪽 골반 앞쪽이 더 늘어나게 하고, 한쪽을 다 마친 뒤 반대쪽을 한다.",
    ],
    hold: "30~45초 유지, 한쪽당 2~5번",
    caution: "골반이 앞으로 돌아가면 스트레칭이 풀리므로 배에 계속 힘을 주고, 바닥에 댄 무릎이 아프면 매트를 말아서 받친다.",
    sources: ["https://www.acefitness.org/resources/everyone/exercise-library/142/kneeling-hip-flexor-stretch/"],
  },
  {
    id: "lying-hamstring-stretch",
    nameKo: "누워서 햄스트링 늘리기",
    area: "햄스트링(허벅지 뒤쪽)",
    why: "가드에서 다리를 들어 올려 상대를 감거나 밀어낼 때 허벅지 뒤쪽이 많이 늘어난다.",
    steps: [
      "등을 대고 누워 한쪽 다리는 펴고, 다른 쪽 다리는 무릎을 굽힌다.",
      "굽힌 무릎을 가슴 쪽으로 가져와 두 손으로 허벅지 뒤를 잡는다(손이 닿지 않으면 발바닥 앞쪽에 끈을 건다).",
      "허벅지 뒤가 당길 때까지 그 다리를 천천히 편다.",
      "자세를 유지한 뒤 다리를 바꿔 반대쪽도 똑같이 한다.",
    ],
    hold: "20~30초 유지, 다리마다 한 번씩",
    caution: "저항이 느껴지는 지점까지만 펴고, 반동을 주거나 너무 멀리 늘리지 않는다.",
    sources: [HARVARD_EASY],
  },
  {
    id: "knees-to-chest",
    nameKo: "무릎 가슴으로 당기기",
    area: "허리·엉덩이",
    why: "가드나 아래 자세에서 등을 둥글게 말고 웅크리는 시간이 길어 허리와 엉덩이를 풀어 주면 좋다.",
    steps: [
      "등을 대고 누워 왼쪽 무릎을 굽히고, 무릎 아래를 두 손으로 감싼다.",
      "왼쪽 무릎을 가슴 쪽으로 천천히 당긴다.",
      "자세를 유지한 뒤 오른쪽 무릎도 똑같이 당긴다.",
      "익숙해지면 두 무릎을 함께 가슴으로 당겨도 된다.",
    ],
    hold: "10~15초 유지, 다리를 바꿔 반복",
    caution: "천천히 당기고, 불편하거나 아프면 당기는 힘을 줄인다.",
    sources: [HARVARD_EASY],
  },
  {
    id: "cross-body-shoulder-stretch",
    nameKo: "팔 가로질러 당기기",
    area: "어깨",
    why: "그립 싸움이나 상대를 끌어안는 동작으로 어깨를 많이 쓰기 때문에 어깨 주변을 부드럽게 해 두면 좋다.",
    steps: [
      "발을 엉덩이 너비로 벌리고 선다.",
      "왼손을 오른쪽 어깨에 올리고, 오른손으로 왼쪽 팔꿈치를 감싼다.",
      "어깨를 아래로, 뒤로 내린 채 왼쪽 팔꿈치를 가슴 쪽으로 부드럽게 당긴다.",
      "정해진 횟수를 마치면 팔을 바꿔 반대쪽도 한다.",
    ],
    hold: "10~30초 유지, 3~4번 반복 후 반대쪽",
    caution: "통증 없이 부드럽게 당기고, 아프면 바로 힘을 뺀다.",
    sources: ["https://www.harvardhealth.org/healthy-aging-and-longevity/4-stretches-to-keep-your-shoulders-in-shape"],
  },
  {
    id: "seated-neck-side-stretch",
    nameKo: "앉아서 목 옆으로 기울이기",
    area: "목",
    why: "상대의 압박 아래에서 목이 눌리거나 한쪽으로 꺾이는 일이 잦아 목 옆쪽을 가볍게 풀어 두면 좋다.",
    steps: [
      "허리를 펴고 앉아 정면을 본다.",
      "오른손으로 왼쪽 어깨를 아래로 지그시 누른다.",
      "어깨를 누른 채 머리를 오른쪽으로 천천히 기울인다.",
      "자세를 유지한 뒤 손과 방향을 바꿔 반대쪽도 한다.",
    ],
    hold: "5초 유지, 양쪽 3번씩",
    caution: "목은 천천히 기울이고, 아프면 바로 멈춘다.",
    sources: ["https://www.nhs.uk/live-well/exercise/flexibility-exercises/"],
  },
];

export const STRETCH_CAUTIONS = [
  "근육은 따뜻할 때 더 잘 늘어나요. 수업이 끝날 때나 따뜻한 샤워 뒤에 하면 좋아요.",
  "반동을 주거나 확 잡아당기지 마세요. 살짝 당기는 느낌이 드는 곳에서 멈추고 버티세요.",
  "스트레칭은 아프면 안 돼요. 통증이 느껴지면 바로 힘을 빼고, 숨을 참지 말고 고르게 쉬세요.",
  "다쳤다면 운동을 멈추고 쉬세요. 나아지지 않거나 더 아파지면 의사나 물리치료사의 진료를 받으세요.",
];

// 위 주의 문구의 출처 (ACE 초보자 스트레칭 안내, NHS 염좌·근육 손상 안내)
export const STRETCH_CAUTION_SOURCES = [
  "https://www.acefitness.org/resources/everyone/blog/6499/flexibility-exercises-for-beginners/",
  "https://www.nhs.uk/conditions/sprains-and-strains/",
];

export const STRETCH_DISCLAIMER = "이 내용은 일반적인 운동 정보이며 의학적 조언이 아니에요. 부상이나 지병이 있다면 전문가와 먼저 상담하세요.";
