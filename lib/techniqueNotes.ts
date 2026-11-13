import { db } from "@/lib/db";

// 내 메모 저장. 비우면 지운다 (빈 메모를 남기지 않는다).
export async function saveTechniqueNote(nameKo: string, text: string) {
  const trimmed = text.trim();
  if (!trimmed) return db.techniqueNotes.delete(nameKo);
  return db.techniqueNotes.put({ nameKo, text: trimmed, updatedAt: new Date().toISOString() });
}
