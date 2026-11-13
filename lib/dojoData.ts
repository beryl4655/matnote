import type { Dojo } from "@/lib/dojos";
import data from "@/data/dojos.json";

// 2026-11-12~13 공개 자료 조사(전국 17개 시·도, 신뢰도 높음·보통). 좌표는 카카오 주소 검색으로 변환한 값이다(빌드 전 1회, 앱은 외부 통신 없음).
export const DOJOS = data as Dojo[];
