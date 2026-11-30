import { db } from "@/lib/db";
import { STARTER_TECHNIQUES } from "@/lib/techniques";
import { localIsoDate } from "@/lib/date";
import type { RecordInput } from "@/lib/record";

// 기록 저장·불러오기. 입력 검증(zod)은 lib/record.ts에 두고, 여기는 가볍게 유지해 홈 등에서 써도 무겁지 않게 한다.
export const QUICK_TECHNIQUE_COUNT = 8;
const DEFAULT_DURATION_MIN = 60;
const RECENT_SESSION_WINDOW = 30;

// F-02: 날짜는 오늘, 유형·시간은 직전 기록(날짜가 가장 최근, 같은 날이면 나중에 만든 것)을 그대로 이어받는다.
// 만든 순서로 고르면 지난 날짜를 나중에 채워 넣었을 때 그 기록 값이 나온다.
// 기술 화면의 "이 기술로 기록하기"에서 오면 그 기술을 미리 골라 둔다.
export async function loadRecordDefaults(techniqueName?: string): Promise<RecordInput> {
  const last = await db.sessions.orderBy("date").last(); // 같은 날짜끼리는 번호(만든 순) 순으로 정렬돼 있다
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
async function frequentTechniqueIds(): Promise<number[]> {
  const recent = await db.sessions.orderBy("date").reverse().limit(RECENT_SESSION_WINDOW).toArray();
  const counts = new Map<number, number>();
  recent.flatMap((session) => session.techniqueIds).forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

// 홈 빠른 기록 뒤 "오늘 배운 기술" 고르기: 최근에 자주 체크한 기술만 (사전 순 채우기 없음).
export async function loadFrequentTechniques(limit: number): Promise<{ id: number; nameKo: string }[]> {
  const ids = (await frequentTechniqueIds()).slice(0, limit);
  return (await db.techniques.bulkGet(ids)).flatMap((t) => (t?.id ? [{ id: t.id, nameKo: t.nameKo }] : []));
}

// 빠른 기록으로 저장한 기록에 기술 하나를 더한다 (이미 있으면 그대로).
export async function addTechniqueToRecord(sessionId: number, techniqueId: number) {
  await db.transaction("rw", db.sessions, async () => {
    const session = await db.sessions.get(sessionId);
    if (!session || session.techniqueIds.includes(techniqueId)) return;
    await db.sessions.update(sessionId, { techniqueIds: [...session.techniqueIds, techniqueId] });
  });
}

export async function loadQuickTechniqueIds(): Promise<number[]> {
  const techniques = await db.techniques.toArray(); // 번호 순
  const nameOf = new Map(techniques.map((t) => [t.id!, t.nameKo]));
  const firstIdOf = new Map<string, number>();
  for (const t of techniques) if (!firstIdOf.has(t.nameKo)) firstIdOf.set(t.nameKo, t.id!);
  // 순서: 자주 쓴 기술 → 흰띠 기본기(기록이 적을 때 빈자리, DB 순서대로면 테이크다운만 나온다) → 나머지.
  const candidates = [
    ...(await frequentTechniqueIds()).filter((id) => nameOf.has(id)), // 없어진 기술 번호가 칸을 차지하지 않게
    ...STARTER_TECHNIQUES.flatMap((n) => firstIdOf.get(n) ?? []),
    ...techniques.map((t) => t.id!),
  ];
  // 복원한 백업에 같은 이름 기술이 여럿 있어도 칩은 이름마다 하나만
  const seen = new Set<string>();
  return candidates.filter((id) => {
    const name = nameOf.get(id)!;
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  }).slice(0, QUICK_TECHNIQUE_COUNT);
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
    satisfaction: session.satisfaction,
    goodTechniqueIds: session.goodTechniqueIds ?? [],
    hardTechniqueIds: session.hardTechniqueIds ?? [],
    sparring: events.map(({ roundNo, partnerBelt, result, techniqueId }) => ({ roundNo, partnerBelt, result, techniqueId })),
  };
}

// 수련 기록과 스파링 이벤트를 한 트랜잭션으로 저장해 반쪽 저장을 막는다.
// 수정 시 스파링 이벤트는 개별 비교 대신 전부 지우고 다시 넣는다.
// 잘 됨/어려웠음은 이번 기록에 체크된 기술만 남기고, 비었으면 저장하지 않는다 (기술 체크를 푼 경우 등).
const keepChecked = (ids: number[] | undefined, checked: number[]) => {
  const kept = (ids ?? []).filter((id) => checked.includes(id));
  return kept.length > 0 ? kept : undefined;
};

export async function saveRecord(input: RecordInput, editId?: number) {
  const { sparring, note, satisfaction, goodTechniqueIds, hardTechniqueIds, ...session } = input;
  const row = {
    ...session,
    note: note.trim() || undefined,
    satisfaction: satisfaction || undefined,
    goodTechniqueIds: keepChecked(goodTechniqueIds, session.techniqueIds),
    hardTechniqueIds: keepChecked(hardTechniqueIds, session.techniqueIds),
  };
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
