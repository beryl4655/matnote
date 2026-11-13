import { z } from "zod";
import { BELTS, SESSION_TYPES, SPARRING_RESULTS, db, type Belt, type SessionType, type SparringResult } from "@/lib/db";
import { localIsoDate } from "@/lib/date";

export const NOTE_MAX_LENGTH = 1000;
export const QUICK_TECHNIQUE_COUNT = 8;
const DURATION_MIN = 1;
const DURATION_MAX = 600;
const DEFAULT_DURATION_MIN = 60;
const RECENT_SESSION_WINDOW = 30;

export const SESSION_TYPE_LABELS: Record<SessionType, string> = { class: "수업", open_mat: "오픈매트", drill: "드릴" };
export const BELT_LABELS: Record<Belt, string> = { white: "화이트", blue: "블루", purple: "퍼플", brown: "브라운", black: "블랙" };
export const RESULT_LABELS: Record<SparringResult, string> = { tapped: "내가 성공", got_tapped: "내가 허용" };

const sparringSchema = z.object({
  roundNo: z.number().int().min(1, "1 이상"),
  partnerBelt: z.enum(BELTS),
  result: z.enum(SPARRING_RESULTS),
  techniqueId: z.number({ error: "기술을 고르세요" }).int().positive("기술을 고르세요"),
});

export const recordSchema = z.object({
  date: z.iso.date("날짜를 입력하세요"),
  type: z.enum(SESSION_TYPES),
  durationMin: z.number({ error: "시간을 입력하세요" }).int().min(DURATION_MIN).max(DURATION_MAX, `${DURATION_MAX}분 이하`),
  techniqueIds: z.array(z.number().int()),
  note: z.string().max(NOTE_MAX_LENGTH, `${NOTE_MAX_LENGTH}자 이하`),
  sparring: z.array(sparringSchema),
});

export type RecordInput = z.infer<typeof recordSchema>;
export type SparringInput = RecordInput["sparring"][number];

// F-02: 날짜는 오늘, 유형·시간은 직전 기록을 그대로 이어받는다.
// 기술 화면의 "이 기술로 기록하기"에서 오면 그 기술을 미리 골라 둔다.
export async function loadRecordDefaults(techniqueName?: string): Promise<RecordInput> {
  const last = await db.sessions.orderBy("id").last();
  const preset = techniqueName ? await db.techniques.where("nameKo").equals(techniqueName).first() : undefined;
  return {
    date: localIsoDate(),
    type: last?.type ?? "class",
    durationMin: last?.durationMin ?? DEFAULT_DURATION_MIN,
    techniqueIds: preset?.id ? [preset.id] : [],
    note: "",
    sparring: [],
  };
}

// F-03: 최근 세션에서 자주 쓴 기술 순, 부족하면 사전 순으로 채운다.
// ponytail: 최근 30회만 집계. 오래된 기록까지 가중치가 필요하면 별도 사용 횟수 컬럼으로 교체.
export async function loadQuickTechniqueIds(): Promise<number[]> {
  const recent = await db.sessions.orderBy("date").reverse().limit(RECENT_SESSION_WINDOW).toArray();
  const counts = new Map<number, number>();
  recent.flatMap((session) => session.techniqueIds).forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  const frequent = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  const allIds = (await db.techniques.toCollection().primaryKeys()) as number[];
  return [...new Set([...frequent, ...allIds])].slice(0, QUICK_TECHNIQUE_COUNT);
}

export async function loadRecordForEdit(sessionId: number): Promise<RecordInput | undefined> {
  const session = await db.sessions.get(sessionId);
  if (!session) return undefined;
  const events = await db.sparringEvents.where("sessionId").equals(sessionId).sortBy("roundNo");
  return {
    date: session.date,
    type: session.type,
    durationMin: session.durationMin,
    techniqueIds: session.techniqueIds,
    note: session.note ?? "",
    sparring: events.map(({ roundNo, partnerBelt, result, techniqueId }) => ({ roundNo, partnerBelt, result, techniqueId })),
  };
}

// 수련 기록과 스파링 이벤트를 한 트랜잭션으로 저장해 반쪽 저장을 막는다.
// 수정 시 스파링 이벤트는 개별 비교 대신 전부 지우고 다시 넣는다.
export async function saveRecord(input: RecordInput, editId?: number) {
  const { sparring, note, ...session } = input;
  const row = { ...session, note: note.trim() || undefined };
  return db.transaction("rw", db.sessions, db.sparringEvents, async () => {
    let sessionId = editId;
    if (sessionId) {
      await db.sessions.put({ ...row, id: sessionId });
      await db.sparringEvents.where("sessionId").equals(sessionId).delete();
    } else {
      sessionId = (await db.sessions.add(row)) as number;
    }
    await db.sparringEvents.bulkAdd(sparring.map((event) => ({ ...event, sessionId, date: session.date })));
    return sessionId;
  });
}

export async function deleteRecord(sessionId: number) {
  await db.transaction("rw", db.sessions, db.sparringEvents, async () => {
    await db.sparringEvents.where("sessionId").equals(sessionId).delete();
    await db.sessions.delete(sessionId);
  });
}

export async function addCustomTechnique(nameKo: string): Promise<number> {
  const existing = await db.techniques.where("nameKo").equals(nameKo).first();
  if (existing?.id) return existing.id;
  return (await db.techniques.add({ nameKo, position: "기타", isCustom: true })) as number;
}
