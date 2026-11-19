import type { RecordInput } from "./record";

// 쓰던 기록 임시 저장: 저장 전에 다른 화면으로 가거나 앱을 닫아도 다시 들어오면 이어서 쓴다.
// 이 기기 브라우저 저장소(localStorage)에만 두고, 저장하거나 "새로 쓰기"를 누르면 지운다.
const DRAFT_PREFIX = "matnote.recordDraft:";
const DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 일주일 지난 임시 저장은 버린다

export const draftKey = (editId?: number) => DRAFT_PREFIX + (editId ?? "new");

// 키 순서가 달라도 같은 값이면 같은 글자가 되게 (아무것도 안 바꿨는데 임시 저장이 남지 않게)
export function canonical(value: unknown): string {
  return JSON.stringify(value, (_, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v));
}

export function readDraft(key: string, now = Date.now()): RecordInput | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { savedAt, values } = JSON.parse(raw) as { savedAt: number; values: RecordInput };
    const looksValid = typeof values?.date === "string" && Array.isArray(values.techniqueIds);
    if (!looksValid || now - savedAt > DRAFT_MAX_AGE_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return values;
  } catch {
    return null;
  }
}

export function writeDraft(key: string, values: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), values }));
  } catch {
    // 저장소가 막힌 환경이면 임시 저장 없이 쓴다.
  }
}

export function clearDraft(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // 위와 같음
  }
}
