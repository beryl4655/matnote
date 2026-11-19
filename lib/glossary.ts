// 주짓수 용어 풀이 (처음 시작한 사람용). 뜻은 짧고 쉬운 말로.
// aliases: 기술 설명 속에서 같은 용어로 찾을 다른 표기.
export interface Term {
  term: string;
  aliases?: string[];
  meaning: string;
}

export const GLOSSARY: Term[] = [
  { term: "가드", meaning: "누운 사람이 다리로 상대를 막고 조절하는 자세예요. 아래에 있어도 공격할 수 있어요." },
  { term: "클로즈드 가드", meaning: "두 다리로 상대 허리를 감고 발목을 교차해 잠근 가드예요." },
  { term: "오픈 가드", meaning: "발목을 잠그지 않고 발·무릎·손으로 상대를 막는 가드를 통틀어 말해요." },
  { term: "하프가드", meaning: "상대의 한쪽 다리만 내 두 다리 사이에 끼워 둔 자세예요." },
  { term: "패스", aliases: ["가드 패스"], meaning: "상대 다리(가드)를 지나 옆이나 위로 올라가 누르는 것이에요." },
  { term: "스윕", meaning: "아래(가드)에서 상대를 넘겨 내가 위로 올라가는 기술이에요." },
  { term: "마운트", meaning: "누운 상대의 배 위에 올라타 앉은 자세예요." },
  { term: "사이드 컨트롤", meaning: "상대 옆에서 가슴으로 눌러 고정한 자세예요." },
  { term: "백 컨트롤", aliases: ["백 테이크"], meaning: "상대 등 뒤에 붙어 다리(훅)와 팔로 잡은 자세예요." },
  { term: "니 온 벨리", meaning: "무릎을 상대 배 위에 올려 누르는 자세예요." },
  { term: "터틀", meaning: "엎드려 몸을 웅크린 수비 자세예요." },
  { term: "테이크다운", meaning: "서 있는 상대를 바닥으로 넘기는 기술이에요." },
  { term: "서브미션", meaning: "관절기나 조르기로 상대가 탭하게 만드는 기술이에요." },
  { term: "탭", meaning: "손이나 발로 매트·상대를 두드려 항복을 알리는 것이에요. 손이 묶였으면 말로 \"탭\"이라고 외쳐도 돼요. 아프거나 위험하면 바로 탭하세요." },
  { term: "초크", meaning: "목을 조르는 서브미션이에요." },
  { term: "관절기", meaning: "팔꿈치·어깨·무릎·발목 관절을 꺾는 서브미션이에요. 암바, 기무라가 대표적이에요." },
  { term: "이스케이프", meaning: "불리한 자세에서 빠져나오는 것이에요." },
  { term: "언더훅", meaning: "내 팔을 상대 겨드랑이 밑으로 넣어 감는 것이에요." },
  { term: "오버훅", meaning: "내 팔로 상대 팔 위를 감싸 누르는 것이에요." },
  { term: "프레임", meaning: "팔이나 다리 뼈를 세워 상대와 거리를 지키는 버팀이에요." },
  { term: "그립", meaning: "도복이나 몸을 잡는 손 모양과 위치예요." },
  { term: "베이스", meaning: "넘어지지 않게 버티는 자세와 균형이에요." },
  { term: "새우빼기", aliases: ["쉬림프"], meaning: "옆으로 누워 엉덩이를 빼며 상대와 공간을 만드는 기본 동작이에요." },
  { term: "업아", aliases: ["브릿지", "우파"], meaning: "엉덩이를 들어 올려 위에 있는 상대를 띄우는 기본 동작이에요." },
  { term: "그랄", aliases: ["스트라이프"], meaning: "띠에 감는 줄이에요. 같은 띠 안에서의 단계를 뜻해요." },
  { term: "스파링", aliases: ["롤링"], meaning: "실제처럼 겨루는 연습이에요." },
  { term: "오픈매트", meaning: "정해진 수업 없이 자유롭게 연습하고 스파링하는 시간이에요." },
];

const MAX_TERMS = 6;

// 기술 설명 글에 나오는 용어. 많으면 구체적인 용어(긴 말: "클로즈드 가드", "언더훅")를 먼저 남기고, 보여 줄 때는 용어집 순서로.
// 그 기술 이름에 이미 들어 있는 용어는 뺀다 (예: "브릿지 (업아)" 화면에서 업아).
export function termsIn(text: string, ownName = ""): Term[] {
  const words = (t: Term) => [t.term, ...(t.aliases ?? [])];
  const found = GLOSSARY.filter((t) => !words(t).some((w) => ownName.includes(w)) && words(t).some((w) => text.includes(w)));
  const keep = new Set([...found].sort((a, b) => b.term.length - a.term.length).slice(0, MAX_TERMS));
  return found.filter((t) => keep.has(t));
}
