import { z } from "zod";
import { BELTS, MAX_STRIPES, MAX_WEEKLY_GOAL, SESSION_TYPES, SPARRING_RESULTS, TECHNIQUE_NOTE_MAX_LENGTH } from "./constants.ts";

// DB 없이 실행되는 순수 로직 (backupFormat.check.ts에서 node로 점검).
export const BACKUP_APP_ID = "matnote";
export const BACKUP_VERSION = 1;
export const BACKUP_REMINDER_DAYS = 14;
const MS_PER_DAY = 86_400_000;

const id = z.number().int().positive();
const MAX_FAVORITES = 1000;
const MAX_FAVORITE_LENGTH = 100;

// 외부 파일은 신뢰 경계다. 스키마에 없는 필드는 zod가 버리므로 백업 파일에 다른 정보가 섞여 있어도 저장되지 않는다.
const backupSchema = z.object({
  app: z.literal(BACKUP_APP_ID),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.iso.datetime(),
  data: z.object({
    settings: z.array(z.object({
      id: z.literal(1),
      belt: z.enum(BELTS),
      stripes: z.number().int().min(0).max(MAX_STRIPES),
      promotedAt: z.string().optional(),
      lastBackupAt: z.string().optional(),
      // 즐겨찾기(기술 이름·도장 id). 예전 백업에는 없으므로 선택 항목.
      favoriteTechniques: z.array(z.string().min(1).max(MAX_FAVORITE_LENGTH)).max(MAX_FAVORITES).optional(),
      favoriteDojos: z.array(z.string().min(1).max(MAX_FAVORITE_LENGTH)).max(MAX_FAVORITES).optional(),
      favoriteCompetitions: z.array(z.string().min(1).max(MAX_FAVORITE_LENGTH)).max(MAX_FAVORITES).optional(),
      weeklyGoal: z.number().int().min(1).max(MAX_WEEKLY_GOAL).optional(),
    })).max(1),
    sessions: z.array(z.object({
      id, date: z.iso.date(), type: z.enum(SESSION_TYPES), durationMin: z.number().int().positive(),
      techniqueIds: z.array(id), note: z.string().optional(),
    })),
    techniques: z.array(z.object({
      id, nameKo: z.string().min(1), nameEn: z.string().optional(), position: z.string(), isCustom: z.boolean(),
    })),
    sparringEvents: z.array(z.object({
      id, sessionId: id, date: z.iso.date(), roundNo: z.number().int().min(1),
      partnerBelt: z.enum(BELTS), result: z.enum(SPARRING_RESULTS), techniqueId: id,
    })),
    // 기술별 내 메모. 예전 백업에는 없으므로 선택 항목.
    techniqueNotes: z.array(z.object({
      nameKo: z.string().min(1).max(MAX_FAVORITE_LENGTH), text: z.string().min(1).max(TECHNIQUE_NOTE_MAX_LENGTH), updatedAt: z.iso.datetime(),
    })).optional(),
  }),
});

export type BackupFile = z.infer<typeof backupSchema>;

export function parseBackup(text: string): BackupFile {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("JSON 파일이 아닙니다.");
  }
  const result = backupSchema.safeParse(json);
  if (!result.success) throw new Error("매트노트 백업 파일이 아니거나 내용이 손상되었습니다.");
  return result.data;
}

export function daysSince(isoDateTime: string, now: Date) {
  return Math.floor((now.getTime() - Date.parse(isoDateTime)) / MS_PER_DAY);
}

// 기록이 하나도 없으면 백업할 것도 없으므로 안내하지 않는다.
export function isBackupDue(lastBackupAt: string | undefined, now: Date, hasRecords: boolean) {
  if (!hasRecords) return false;
  return !lastBackupAt || daysSince(lastBackupAt, now) >= BACKUP_REMINDER_DAYS;
}
