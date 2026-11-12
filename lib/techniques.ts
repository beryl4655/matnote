import type { Technique } from "@/lib/db";

// ponytail: 샘플 10개만 넣어 둠. PRD의 기본 기술 60개 목록이 확정되면 교체.
export const DEFAULT_TECHNIQUES: Technique[] = [
  { nameKo: "리어 네이키드 초크", nameEn: "Rear Naked Choke", position: "백", isCustom: false },
  { nameKo: "암바", nameEn: "Armbar", position: "가드", isCustom: false },
  { nameKo: "트라이앵글 초크", nameEn: "Triangle Choke", position: "가드", isCustom: false },
  { nameKo: "기무라", nameEn: "Kimura", position: "사이드", isCustom: false },
  { nameKo: "아메리카나", nameEn: "Americana", position: "사이드", isCustom: false },
  { nameKo: "길로틴 초크", nameEn: "Guillotine Choke", position: "스탠딩", isCustom: false },
  { nameKo: "크로스 칼라 초크", nameEn: "Cross Collar Choke", position: "마운트", isCustom: false },
  { nameKo: "시저 스윕", nameEn: "Scissor Sweep", position: "가드", isCustom: false },
  { nameKo: "토리안도 패스", nameEn: "Toreando Pass", position: "패스", isCustom: false },
  { nameKo: "엘보 이스케이프", nameEn: "Elbow Escape", position: "이스케이프", isCustom: false },
];
