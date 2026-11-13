import type { Competition } from "@/lib/competitions";
import data from "@/data/competitions.json";

// 공식 홈페이지·공지에서 확인한 일정 (출처는 각 항목 sources). 앱에 함께 들어가므로 외부 통신이 없다.
export const COMPETITIONS = data as Competition[];
