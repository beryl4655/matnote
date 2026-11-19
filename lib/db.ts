import Dexie, { type EntityTable, type Table } from "dexie";
import { missingDefaults, toDefaultTechniques } from "@/lib/techniques";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";
import type { OpenMat } from "@/lib/openMats";
import { BELTS, SESSION_TYPES, SPARRING_RESULTS } from "@/lib/constants";

export { BELTS, SESSION_TYPES, SPARRING_RESULTS };

export type Belt = (typeof BELTS)[number];
export type SessionType = (typeof SESSION_TYPES)[number];
export type SparringResult = (typeof SPARRING_RESULTS)[number];

export const SETTINGS_ID = 1;

export interface MyDojo {
  name: string;
  memo?: string;
  openMat?: OpenMat; // 이 도장의 오픈매트 요일·시간 (홈 "이번 주 오픈매트"에 쓴다)
}

export interface Settings {
  id: typeof SETTINGS_ID;
  belt: Belt;
  stripes: number;
  promotedAt?: string;
  lastBackupAt?: string;
  favoriteTechniques?: string[]; // 즐겨찾기한 기술 이름
  favoriteDojos?: string[]; // 예전 도장 목록의 즐겨찾기 (목록을 내린 뒤로 쓰지 않음, 옛 백업 호환용)
  restWeeks?: string[]; // 부상·휴식으로 쉰 주 (그 주 월요일 날짜). 연속 기록을 끊지 않는다
  myDojos?: MyDojo[]; // 사용자가 직접 적어 둔 도장 (이름·메모만, 이 기기에만)
  favoriteCompetitions?: string[]; // 관심 대회 id
  weeklyGoal?: number; // 주간 수련 목표 횟수 (1~7)
  sampleRecords?: string[]; // 화면 확인용 예시 기록의 지문 (#demo). 백업 파일에는 넣지 않아 복원하면 함께 사라진다
}

export interface TrainingSession {
  id?: number;
  date: string;
  type: SessionType;
  durationMin: number;
  techniqueIds: number[];
  note?: string;
  satisfaction?: number; // 오늘 수련 만족도 1~5 (선택)
  goodTechniqueIds?: number[]; // 배운 기술 중 "잘 됐다" 표시한 것 (techniqueIds의 일부)
  hardTechniqueIds?: number[]; // 배운 기술 중 "어려웠다" 표시한 것
}

export interface Technique {
  id?: number;
  nameKo: string;
  nameEn?: string;
  position: string;
  isCustom: boolean;
}

// 상대 이름은 저장하지 않는다 (개인정보 미수집 원칙). 30일 패턴 집계를 위해 date를 함께 둔다.
export interface SparringEvent {
  id?: number;
  sessionId: number;
  date: string;
  roundNo: number;
  partnerBelt: Belt;
  result: SparringResult;
  techniqueId: number;
}

// 기술별 내 메모 (교본에 없는 나만의 디테일). 기술 이름으로 하나씩.
export interface TechniqueNote {
  nameKo: string;
  text: string;
  updatedAt: string;
}

// 모든 데이터는 이 기기의 IndexedDB에만 저장되며 외부로 전송하지 않는다.
export const db = new Dexie("matnote") as Dexie & {
  settings: EntityTable<Settings, "id">;
  sessions: EntityTable<TrainingSession, "id">;
  techniques: EntityTable<Technique, "id">;
  sparringEvents: EntityTable<SparringEvent, "id">;
  techniqueNotes: EntityTable<TechniqueNote, "nameKo">;
};

db.version(1).stores({
  settings: "id",
  sessions: "++id, date, *techniqueIds",
  techniques: "++id, nameKo, position",
  sparringEvents: "++id, sessionId, date, result, techniqueId",
});

export const DEFAULT_TECHNIQUES = toDefaultTechniques(TECHNIQUE_INDEX);

export async function addMissingDefaultTechniques(table: EntityTable<Technique, "id">) {
  const missing = missingDefaults(await table.toArray(), DEFAULT_TECHNIQUES);
  if (missing.length > 0) await table.bulkAdd(missing);
}

// v2: 기본 기술 60개 → 교본 기술 전체. 스키마는 그대로이고, 기존 기술·기록 연결은 두고 없는 기본 기술만 더한다.
db.version(2).stores({}).upgrade((tx) => addMissingDefaultTechniques(tx.table("techniques")));

// v3: 기술별 내 메모 테이블 추가 (기존 데이터는 그대로).
db.version(3).stores({ techniqueNotes: "nameKo" });

// 교본에서 이름을 바꾼 기술 (예전 이름 → 새 이름). 기술 줄(같은 이름 줄 전부)·내 메모·즐겨찾기를 새 이름으로 옮긴 뒤,
// 새 이름 줄이 겹치면(v1→v2 업그레이드가 새 이름 기본 기술을 먼저 더한 경우, 직접 만든 기술 등) 하나로 합친다.
export const RENAMED_TECHNIQUES: Record<string, string> = { "에이오키 락": "아오키 락" };
type TableSource = { table: Dexie["table"] };

const swapId = (ids: number[], fromId: number, toId: number) => [...new Set(ids.map((id) => (id === fromId ? toId : id)))];

// 예시 기록 지문(lib/sampleData.ts의 fingerprint 형식)에 든 기술 번호도 옮긴다.
// 안 옮기면 합친 뒤 예시가 "고친 기록"으로 보여 "예시만 지우기"에서 빠진다. 키 순서는 그대로 둔다.
function swapIdInSamplePrint(print: string, fromId: number, toId: number): string {
  try {
    const p = JSON.parse(print) as { techniqueIds: number[]; sparring: string[]; goodTechniqueIds?: number[]; hardTechniqueIds?: number[] };
    p.techniqueIds = swapId(p.techniqueIds, fromId, toId);
    if (p.goodTechniqueIds) p.goodTechniqueIds = swapId(p.goodTechniqueIds, fromId, toId);
    if (p.hardTechniqueIds) p.hardTechniqueIds = swapId(p.hardTechniqueIds, fromId, toId);
    p.sparring = p.sparring.map((e) => e.replace(new RegExp(`/${fromId}$`), `/${toId}`));
    return JSON.stringify(p);
  } catch {
    return print;
  }
}

// 기술 줄 하나를 다른 줄로 합친다: 기록·스파링·예시 지문이 가리키는 번호를 옮기고 옛 줄을 지운다.
async function mergeTechniqueInto(source: TableSource, fromId: number, toId: number) {
  await source.table<TrainingSession, number>("sessions").where("techniqueIds").equals(fromId).modify((s) => {
    s.techniqueIds = swapId(s.techniqueIds, fromId, toId);
    if (s.goodTechniqueIds) s.goodTechniqueIds = swapId(s.goodTechniqueIds, fromId, toId);
    if (s.hardTechniqueIds) s.hardTechniqueIds = swapId(s.hardTechniqueIds, fromId, toId);
    // 합치기 전 두 기술에 잘 됨·어려웠음이 따로 붙어 있었다면 합친 기술은 판단을 지운다 (둘 다 남기면 모순).
    const both = (s.goodTechniqueIds ?? []).filter((id) => s.hardTechniqueIds?.includes(id));
    if (both.length > 0) {
      s.goodTechniqueIds = s.goodTechniqueIds!.filter((id) => !both.includes(id));
      s.hardTechniqueIds = s.hardTechniqueIds!.filter((id) => !both.includes(id));
    }
  });
  await source.table<SparringEvent, number>("sparringEvents").where("techniqueId").equals(fromId).modify({ techniqueId: toId });
  await source.table<Settings, number>("settings").toCollection().modify((s) => {
    if (s.sampleRecords) s.sampleRecords = s.sampleRecords.map((p) => swapIdInSamplePrint(p, fromId, toId));
  });
  await source.table<Technique, number>("techniques").delete(fromId);
}

// 같은 이름 기술이 여러 줄이면 하나로 합친다 (손댄 백업 등으로 들어올 수 있다 — 앱에서 기술을 더할 때는 같은 이름을 재사용한다).
// 남길 줄: 교본 기본 기술이 우선, 그다음 번호가 작은 것.
export async function mergeDuplicateTechniques(source: TableSource) {
  const rows = await source.table<Technique, number>("techniques").toArray();
  rows.sort((a, b) => Number(a.isCustom) - Number(b.isCustom) || a.id! - b.id!);
  const keep = new Map<string, number>();
  for (const t of rows) {
    const target = keep.get(t.nameKo);
    if (target === undefined) keep.set(t.nameKo, t.id!);
    else await mergeTechniqueInto(source, t.id!, target);
  }
}

// 두 이름에 메모가 다 있으면 새 메모 뒤에 옛 메모를 통째로 붙인다 (자르지 않는다. 그래서 백업 검증은 메모 길이에 상한을 두지 않는다 — 입력 칸만 2000자).
async function renameNote(source: TableSource, from: string, to: string) {
  const notes = source.table<TechniqueNote, string>("techniqueNotes");
  const old = await notes.get(from);
  if (!old) return;
  const current = await notes.get(to);
  const text = current ? `${current.text}\n\n${old.text}` : old.text;
  const updatedAt = current && current.updatedAt > old.updatedAt ? current.updatedAt : old.updatedAt;
  await notes.put({ nameKo: to, text, updatedAt });
  await notes.delete(from);
}

export async function renameTechniques(source: TableSource) {
  for (const [from, to] of Object.entries(RENAMED_TECHNIQUES)) {
    await source.table<Technique, number>("techniques").where("nameKo").equals(from).modify({ nameKo: to });
    await renameNote(source, from, to);
  }
  await source.table<Settings, number>("settings").toCollection().modify((s) => {
    if (s.favoriteTechniques) s.favoriteTechniques = [...new Set(s.favoriteTechniques.map((n) => RENAMED_TECHNIQUES[n] ?? n))];
  });
  await mergeDuplicateTechniques(source);
}

// v4: 기술 이름 변경(에이오키 락 → 아오키 락) + 같은 이름 줄 합치기. 스키마는 그대로.
db.version(4).stores({}).upgrade((tx) => renameTechniques(tx));

// v5·v6: 이전 버전에서 복원으로 들어온 같은 이름 기술 줄(옛 이름 줄 포함)을 정리한다. 스키마는 그대로.
// (v6은 잠깐 배포됐던 버전 번호라 유지한다 — 버전 번호는 낮출 수 없다.)
// 11월 17일 잠깐 쓰던 localStorage 예시 목록은 옮기지 않는다: 숨긴 #demo 기능을 1시간가량 쓴 기기에만 있고,
// 못 옮겨도 그 예시가 "예시만 지우기" 대상에서 빠질 뿐(기록 화면에서 직접 지울 수 있다).
db.version(5).stores({}).upgrade((tx) => renameTechniques(tx));
db.version(6).stores({}).upgrade((tx) => renameTechniques(tx));

// 다른 탭·앱 창에서 데이터를 모두 지우거나 앱이 새 구조로 바뀌면, 이 창은 옛 화면을 보여 주지 않도록 새로 고친다.
// (지운 데이터베이스에 반쯤 쓴 기록이 다시 저장되는 것도 막는다.)
db.on("versionchange", () => {
  db.close();
  if (typeof window !== "undefined") window.location.reload();
  return false;
});

// 앱 업데이트로 교본 기술이 늘면, DB 구조를 바꾸지 않아도 열 때마다 빠진 기본 기술을 채운다.
// 쓰기 트랜잭션 안에서 읽고 더하므로 탭 여러 개가 동시에 열어도 두 번 들어가지 않는다.
// 실패해도(저장 공간 부족 등) 앱 열기는 막지 않는다 — 기존 기록은 그대로 쓰고, 다음에 열 때 다시 채운다.
// 값이 비어 있는 행(저장 도중 앱이 끊기는 등으로 생김)을 지운다. 하나라도 있으면 목록을 읽을 때마다 오류가 나 앱이 열리지 않는다.
// 기본 키와 값을 같은 순서(기본 키 순)로 읽어 짝을 맞춘다.
async function removeEmptyRows(table: Table) {
  const [keys, rows] = await Promise.all([table.toCollection().primaryKeys(), table.toArray()]);
  const empty = keys.filter((_, i) => rows[i] == null);
  if (empty.length > 0) await table.bulkDelete(empty);
}

const RECORD_TABLES = ["settings", "sessions", "sparringEvents", "techniques", "techniqueNotes"];

db.on("ready", (vip) =>
  Promise.all(RECORD_TABLES.map((name) => removeEmptyRows(vip.table(name))))
    .catch((error) => console.warn("빈 행 정리 실패, 다음에 다시 시도:", error))
    .then(() => vip.transaction("rw", vip.table("techniques"), () => addMissingDefaultTechniques(vip.table("techniques"))))
    .catch((error) => console.warn("기본 기술 채우기 실패, 다음에 다시 시도:", error)));

db.on("populate", (tx) => {
  tx.table("techniques").bulkAdd(DEFAULT_TECHNIQUES);
});
