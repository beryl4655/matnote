import Dexie, { type EntityTable, type Transaction } from "dexie";
import { missingDefaults, toDefaultTechniques } from "@/lib/techniques";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";
import { BELTS, SESSION_TYPES, SPARRING_RESULTS } from "@/lib/constants";

export { BELTS, SESSION_TYPES, SPARRING_RESULTS };

export type Belt = (typeof BELTS)[number];
export type SessionType = (typeof SESSION_TYPES)[number];
export type SparringResult = (typeof SPARRING_RESULTS)[number];

export const SETTINGS_ID = 1;

export interface MyDojo {
  name: string;
  memo?: string;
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
    const p = JSON.parse(print) as { techniqueIds: number[]; sparring: string[] };
    p.techniqueIds = swapId(p.techniqueIds, fromId, toId);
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

// 11월 17일 잠깐 쓰던 버전은 예시 기록 지문 목록을 localStorage에 적었다. 업그레이드 때 DB 목록으로 옮기고,
// 지우는 건 DB 열기(업그레이드 포함)가 성공한 뒤에 한다 — 업그레이드가 실패해 롤백되면 다음에 다시 옮길 수 있게.
const LEGACY_SAMPLE_KEYS = ["matnote-sample-records", "matnote.sampleRecords"];
function readLegacySampleList(): string[] {
  try {
    return LEGACY_SAMPLE_KEYS.flatMap((k) => {
      const v: unknown = JSON.parse(localStorage.getItem(k) ?? "[]");
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
    });
  } catch {
    return []; // 읽을 수 없는(깨진) 목록은 옮길 것도 없다
  }
}

// 업그레이드 단계마다 쓰는 기술 데이터 정리: 옛 예시 목록을 먼저 DB로 옮긴 뒤(그래야 기술 번호가 바뀔 때 함께 맞춰진다) 이름 변경·같은 이름 합치기.
// 한 번의 업그레이드에서 여러 단계가 이어서 실행되면 옛 목록은 첫 단계에서만 옮긴다
// (다음 단계에서 다시 읽으면 번호를 옮기기 전 지문이 또 들어간다).
let legacySamplesMoved = false;
async function upgradeTechniqueData(tx: Transaction) {
  const legacy = legacySamplesMoved ? [] : readLegacySampleList();
  legacySamplesMoved = true;
  if (legacy.length > 0) {
    await tx.table<Settings, number>("settings").toCollection().modify((s) => { s.sampleRecords = [...new Set([...(s.sampleRecords ?? []), ...legacy])]; });
  }
  await renameTechniques(tx);
}

// v4: 기술 이름 변경(에이오키 락 → 아오키 락) + 같은 이름 줄 합치기. 스키마는 그대로.
db.version(4).stores({}).upgrade(upgradeTechniqueData);

// v5: 이전 버전에서 복원으로 들어온 같은 이름 기술 줄(옛 이름 줄 포함)을 정리한다. 스키마는 그대로.
db.version(5).stores({}).upgrade(upgradeTechniqueData);

// v6: 11월 17일 버전의 옛 예시 목록이 남아 있던 기기를 위해 한 번 더 (v5로 이미 올라간 기기 포함).
db.version(6).stores({}).upgrade(upgradeTechniqueData);

db.on("ready", () => {
  try { LEGACY_SAMPLE_KEYS.forEach((k) => localStorage.removeItem(k)); } catch { /* 저장소가 막힌 환경: 다음에 다시 시도 */ }
});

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
db.on("ready", (vip) =>
  vip.transaction("rw", vip.table("techniques"), () => addMissingDefaultTechniques(vip.table("techniques")))
    .catch((error) => console.warn("기본 기술 채우기 실패, 다음에 다시 시도:", error)));

db.on("populate", (tx) => {
  tx.table("techniques").bulkAdd(DEFAULT_TECHNIQUES);
});
