// 백업 안내 시점 계산. 검증 도구(zod) 없이 홈에서 쓸 수 있게 따로 둔다.
export const BACKUP_REMINDER_DAYS = 14;
const MS_PER_DAY = 86_400_000;

export function daysSince(isoDateTime: string, now: Date) {
  return Math.floor((now.getTime() - Date.parse(isoDateTime)) / MS_PER_DAY);
}

// 기록이 하나도 없으면 백업할 것도 없으므로 안내하지 않는다.
export function isBackupDue(lastBackupAt: string | undefined, now: Date, hasRecords: boolean) {
  if (!hasRecords) return false;
  return !lastBackupAt || daysSince(lastBackupAt, now) >= BACKUP_REMINDER_DAYS;
}
