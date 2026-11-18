import { SETTINGS_ID, addMissingDefaultTechniques, db, mergeDuplicateTechniques, renameTechniques, type Belt } from "@/lib/db";
import { sessionRows, toCsv } from "@/lib/csv";
import { localIsoDate } from "@/lib/date";
import { downloadBlob } from "@/lib/download";
import { BACKUP_APP_ID, BACKUP_VERSION, type BackupFile } from "@/lib/backupFormat";
import { loadSettings } from "@/lib/settings";
import { clearLegacySampleList } from "@/lib/sampleData";

export { loadSettings };

export async function saveProfile(belt: Belt, stripes: number) {
  await db.transaction("rw", db.settings, async () => {
    const existing = await loadSettings();
    await db.settings.put({ ...existing, id: SETTINGS_ID, belt, stripes });
  });
}

async function buildBackup(): Promise<BackupFile> {
  const [settings, sessions, techniques, sparringEvents, techniqueNotes] = await Promise.all([
    db.settings.toArray(), db.sessions.toArray(), db.techniques.toArray(), db.sparringEvents.toArray(), db.techniqueNotes.toArray(),
  ]);
  return {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    // 예시 기록 목록(#demo)은 이 기기에서만 쓰는 값이라 백업 파일에 넣지 않는다
    data: { settings: settings.map((row) => ({ ...row, sampleRecords: undefined })), sessions, techniques, sparringEvents, techniqueNotes } as BackupFile["data"],
  };
}


function downloadJson(file: BackupFile) {
  downloadBlob(new Blob([JSON.stringify(file)], { type: "application/json" }), `matnote-backup-${localIsoDate()}.json`);
}

// 엑셀·구글 시트에서 보는 기록 표. 복원에는 쓰지 않는다(복원은 백업 파일로).
export async function exportCsv() {
  const [sessions, events, techniques] = await Promise.all([db.sessions.toArray(), db.sparringEvents.toArray(), db.techniques.toArray()]);
  const names = new Map(techniques.map((t) => [t.id!, t.nameKo]));
  const csv = toCsv(sessionRows(sessions, events, names));
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), `matnote-records-${localIsoDate()}.csv`);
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
    await db.techniqueNotes.bulkAdd(data.techniqueNotes ?? []);
    await db.sparringEvents.bulkAdd(data.sparringEvents);
    // 예전 백업의 옛 기술 이름을 새 이름으로 (안 하면 아래에서 새 이름 기술이 따로 하나 더 생긴다).
    // 기록·스파링·메모를 모두 넣은 뒤에 해야 함께 옮겨진다.
    await renameTechniques(db);
    await mergeDuplicateTechniques(db); // 같은 이름 기술 줄이 든 백업이어도 하나로 (화면마다 같은 이름이 두 번 나오지 않게)
    await addMissingDefaultTechniques(db.techniques); // 예전 백업에는 새로 늘어난 기본 기술이 없으므로 채운다
  });
  clearLegacySampleList(); // 이전 버전이 localStorage에 남긴 예시 목록도 복원 기록과 겹치지 않게 지운다
}
