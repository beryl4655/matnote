import { z } from "@/lib/zod";
import { BELTS, SESSION_TYPES, SPARRING_RESULTS } from "@/lib/db";
import { SATISFACTION_MAX } from "@/lib/constants";

export const NOTE_MAX_LENGTH = 1000;
const DURATION_MIN = 1;
const DURATION_MAX = 600;

export { BELT_LABELS, RESULT_LABELS, SESSION_TYPE_LABELS } from "@/lib/constants";

const sparringSchema = z.object({
  roundNo: z.number().int().min(1, "1 이상"),
  partnerBelt: z.enum(BELTS),
  result: z.enum(SPARRING_RESULTS),
  techniqueId: z.number({ error: "기술을 고르세요" }).int().positive("기술을 고르세요"),
});

export const recordSchema = z.object({
  date: z.iso.date("날짜를 입력하세요"),
  type: z.enum(SESSION_TYPES),
  durationMin: z.number({ error: "시간을 입력하세요" }).int("분은 정수로 입력하세요").min(DURATION_MIN, `${DURATION_MIN}분 이상 입력하세요`).max(DURATION_MAX, `${DURATION_MAX}분 이하로 입력하세요`),
  techniqueIds: z.array(z.number().int()),
  note: z.string().max(NOTE_MAX_LENGTH, `${NOTE_MAX_LENGTH}자 이하`),
  sparring: z.array(sparringSchema),
  // 선택 항목: 오늘 만족도와 기술별 잘 됨/어려웠음. 비워 둬도 저장된다.
  satisfaction: z.number().int().min(1).max(SATISFACTION_MAX).optional(),
  goodTechniqueIds: z.array(z.number().int()).optional(),
  hardTechniqueIds: z.array(z.number().int()).optional(),
});

export type RecordInput = z.infer<typeof recordSchema>;
export type SparringInput = RecordInput["sparring"][number];

export { addCustomTechnique, deleteRecord, loadQuickTechniqueIds, loadRecordDefaults, loadRecordForEdit, saveRecord, QUICK_TECHNIQUE_COUNT } from "@/lib/recordStore";
