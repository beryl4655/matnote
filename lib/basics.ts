// 배우기 > 흰띠 첫걸음: 처음 몇 달 동안 자주 배우는 기본기를 교본에서 골라 묶는다.
// 이름은 교본(data/techniques.json)과 같아야 한다 — techniques.check.ts가 확인한다.
export interface BasicGroup {
  title: string;
  description: string;
  names: string[];
}

export const BASIC_GROUPS: BasicGroup[] = [
  {
    title: "몸풀기 기본 동작",
    description: "수업 시작 때 혼자 하는 동작이에요. 모든 기술의 바탕이 돼요.",
    names: ["새우빼기 (쉬림프)", "브릿지 (업아)", "앞구르기 낙법", "뒤구르기 (백 숄더 롤)", "뒤로 넘어지기 낙법", "테크니컬 스탠드업"],
  },
  {
    title: "깔렸을 때 빠져나오기",
    description: "처음엔 공격보다 버티고 빠져나오는 게 먼저예요.",
    names: ["프레임 만들기", "엘보 이스케이프", "브릿지 앤 롤", "사이드 가드 리커버리"],
  },
  {
    title: "가드에서",
    description: "누운 자세에서 가장 먼저 배우는 공격과 스윕이에요.",
    names: ["암바", "트라이앵글 초크", "기무라", "시저 스윕", "힙 범프 스윕"],
  },
  {
    title: "위에서",
    description: "상대 가드를 열고 지나가서 눌러 두는 기본이에요.",
    names: ["클로즈드 가드 브레이크(무릎)", "토리안도 패스", "사이드 컨트롤 유지", "마운트 유지"],
  },
  {
    title: "서서 시작할 때",
    description: "스파링이 서서 시작하면 이것부터 해요.",
    names: ["가드 풀", "스프롤"],
  },
];
