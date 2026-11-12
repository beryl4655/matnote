import Dexie, { type EntityTable } from "dexie";
import { DEFAULT_TECHNIQUES } from "@/lib/techniques";

export const BELTS = ["white", "blue", "purple", "brown", "black"] as const;
export const SESSION_TYPES = ["class", "open_mat", "drill"] as const;
export const SPARRING_RESULTS = ["tapped", "got_tapped"] as const;

export type Belt = (typeof BELTS)[number];
export type SessionType = (typeof SESSION_TYPES)[number];
export type SparringResult = (typeof SPARRING_RESULTS)[number];

export const SETTINGS_ID = 1;

export interface Settings {
  id: typeof SETTINGS_ID;
  belt: Belt;
  stripes: number;
  promotedAt?: string;
  lastBackupAt?: string;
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

// 모든 데이터는 이 기기의 IndexedDB에만 저장되며 외부로 전송하지 않는다.
export const db = new Dexie("matnote") as Dexie & {
  settings: EntityTable<Settings, "id">;
  sessions: EntityTable<TrainingSession, "id">;
  techniques: EntityTable<Technique, "id">;
  sparringEvents: EntityTable<SparringEvent, "id">;
};

db.version(1).stores({
  settings: "id",
  sessions: "++id, date, *techniqueIds",
  techniques: "++id, nameKo, position",
  sparringEvents: "++id, sessionId, date, result, techniqueId",
});

db.on("populate", (tx) => {
  tx.table("techniques").bulkAdd(DEFAULT_TECHNIQUES);
});
