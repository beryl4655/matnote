import { SETTINGS_ID, addMissingDefaultTechniques, db, type Belt } from "@/lib/db";
import { sessionRows, toCsv } from "@/lib/csv";
import { localIsoDate } from "@/lib/date";
import { BACKUP_APP_ID, BACKUP_VERSION, type BackupFile } from "@/lib/backupFormat";
import { loadSettings } from "@/lib/settings";

export { loadSettings };

export async function saveProfile(belt: Belt, stripes: number) {
  const existing = await loadSettings();
  await db.settings.put({ ...existing, id: SETTINGS_ID, belt, stripes });
}

async function buildBackup(): Promise<BackupFile> {
  const [settings, sessions, techniques, sparringEvents, techniqueNotes] = await Promise.all([
    db.settings.toArray(), db.sessions.toArray(), db.techniques.toArray(), db.sparringEvents.toArray(), db.techniqueNotes.toArray(),
  ]);
  return {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: { settings, sessions, techniques, sparringEvents, techniqueNotes } as BackupFile["data"],
  };
}

// 서버를 거치지 않고 브라우저 안에서 파일을 만들어 기기에 저장한다.
function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function downloadJson(file: BackupFile) {
  downloadFile(new Blob([JSON.stringify(file)], { type: "application/json" }), `matnote-backup-${localIsoDate()}.json`);
}

// 엑셀·구글 시트에서 보는 기록 표. 복원에는 쓰지 않는다(복원은 백업 파일로).
export async function exportCsv() {
  const [sessions, events, techniques] = await Promise.all([db.sessions.toArray(), db.sparringEvents.toArray(), db.techniques.toArray()]);
  const names = new Map(techniques.map((t) => [t.id!, t.nameKo]));
  const csv = toCsv(sessionRows(sessions, events, names));
  downloadFile(new Blob([csv], { type: "text/csv;charset=utf-8" }), `matnote-records-${localIsoDate()}.csv`);
  return sessions.length;
}

export async function exportBackup() {
  const file = await buildBackup();
  downloadJson(file);
  await db.settings.update(SETTINGS_ID, { lastBackupAt: file.exportedAt });
}

// 병합하지 않고 통째로 교체한다. id를 그대로 넣어 세션·스파링·기술 간 참조를 유지한다.
// 복원된 데이터는 그 백업 파일과 같으므로 마지막 백업 시각을 파일 생성 시각으로 둔다.
export async function restoreBackup({ data, exportedAt }: BackupFile) {
  await db.transaction("rw", [db.settings, db.sessions, db.techniques, db.sparringEvents, db.techniqueNotes], async () => {
    await Promise.all([db.settings.clear(), db.sessions.clear(), db.techniques.clear(), db.sparringEvents.clear(), db.techniqueNotes.clear()]);
    await db.settings.bulkAdd(data.settings.map((s) => ({ ...s, lastBackupAt: exportedAt })));
    await db.sessions.bulkAdd(data.sessions);
    await db.techniques.bulkAdd(data.techniques);
    await addMissingDefaultTechniques(db.techniques); // 예전 백업에는 새로 늘어난 기본 기술이 없으므로 채운다
    await db.sparringEvents.bulkAdd(data.sparringEvents);
    await db.techniqueNotes.bulkAdd(data.techniqueNotes ?? []);
  });
}
