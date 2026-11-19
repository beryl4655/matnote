import { z } from "./zod.ts";
import { BELTS, MAX_REST_WEEKS, MAX_STRIPES, MAX_WEEKLY_GOAL, MY_DOJO_MAX, MY_DOJO_MEMO_MAX, MY_DOJO_NAME_MAX, SESSION_TYPES, SPARRING_RESULTS, SATISFACTION_MAX } from "./constants.ts";

// DB 없이 실행되는 순수 로직 (backupFormat.check.ts에서 node로 점검).
export const BACKUP_APP_ID = "matnote";
export const BACKUP_VERSION = 1;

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
      restWeeks: z.array(z.iso.date()).max(MAX_REST_WEEKS).optional(),
      myDojos: z.array(z.object({
        name: z.string().min(1).max(MY_DOJO_NAME_MAX),
        memo: z.string().max(MY_DOJO_MEMO_MAX).optional(),
        openMat: z.object({
          days: z.array(z.number().int().min(0).max(6)).min(1).max(7),
          time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
        }).optional(),
      })).max(MY_DOJO_MAX).optional(),
    })).max(1),
    sessions: z.array(z.object({
      id, date: z.iso.date(), type: z.enum(SESSION_TYPES), durationMin: z.number().int().positive(),
      techniqueIds: z.array(id), note: z.string().optional(),
      satisfaction: z.number().int().min(1).max(SATISFACTION_MAX).optional(),
      goodTechniqueIds: z.array(id).optional(), hardTechniqueIds: z.array(id).optional(),
    })),
    techniques: z.array(z.object({
      id, nameKo: z.string().min(1), nameEn: z.string().optional(), position: z.string(), isCustom: z.boolean(),
    })),
    sparringEvents: z.array(z.object({
      id, sessionId: id, date: z.iso.date(), roundNo: z.number().int().min(1),
      partnerBelt: z.enum(BELTS), result: z.enum(SPARRING_RESULTS), techniqueId: id,
    })),
    // 기술별 내 메모. 예전 백업에는 없으므로 선택 항목.
    // 메모 글자 수 상한은 두지 않는다: 이름이 바뀐 기술은 두 메모가 합쳐져 2000자를 넘을 수 있고, 내보낸 백업은 언제나 다시 복원돼야 한다.
    techniqueNotes: z.array(z.object({
      nameKo: z.string().min(1).max(MAX_FAVORITE_LENGTH), text: z.string().min(1), updatedAt: z.iso.datetime(),
    })).optional(),
  }),
});

export type BackupFile = z.infer<typeof backupSchema>;

export function parseBackup(text: string): BackupFile {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("JSON 파일이 아니에요.");
  }
  const result = backupSchema.safeParse(json);
  if (!result.success) throw new Error("매트노트 백업 파일이 아니거나 내용이 손상됐어요.");
  return result.data;
}

export { BACKUP_REMINDER_DAYS, daysSince, isBackupDue } from "./backupDue.ts";
