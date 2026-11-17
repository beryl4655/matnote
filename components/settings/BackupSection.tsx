"use client";

import { useState, type ChangeEvent } from "react";
import { exportBackup, exportCsv, restoreBackup } from "@/lib/backup";
import { daysSince, parseBackup } from "@/lib/backupFormat";
import { Button } from "@/components/ui/button";

function lastBackupText(lastBackupAt?: string) {
  if (!lastBackupAt) return "아직 백업하지 않았습니다.";
  const days = daysSince(lastBackupAt, new Date());
  return `마지막 백업: ${new Date(lastBackupAt).toLocaleDateString("ko-KR")} (${days === 0 ? "오늘" : `${days}일 전`})`;
}

export function BackupSection({ lastBackupAt }: { lastBackupAt?: string }) {
  const [message, setMessage] = useState("");

  async function handleCsv() {
    const count = await exportCsv();
    setMessage(`기록 ${count}건을 표 파일(CSV)로 저장했습니다.`);
  }

  async function handleExport() {
    await exportBackup();
    setMessage("백업 파일을 저장했습니다. 클라우드 드라이브 등 이 기기 밖에도 보관해 두세요.");
  }

  async function handleRestore(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    setMessage("");
    if (!file) return;
    try {
      const backup = parseBackup(await file.text());
      const summary = `${new Date(backup.exportedAt).toLocaleDateString("ko-KR")} 백업, 수련 ${backup.data.sessions.length}건`;
      if (!window.confirm(`${summary}으로 현재 데이터를 모두 교체할까요? 지금 기록은 지워지며 되돌릴 수 없습니다.`)) return;
      await restoreBackup(backup);
      setMessage(`복원했습니다 (${summary}).`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "복원하지 못했습니다.");
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{lastBackupText(lastBackupAt)}</p>
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" onClick={handleExport}>백업 파일 저장</Button>
        <Button type="button" variant="outline" asChild>
          <label className="cursor-pointer">
            백업에서 복원
            <input type="file" name="backup-file" accept="application/json,.json" className="sr-only" onChange={handleRestore} />
          </label>
        </Button>
      </div>
      <Button type="button" variant="ghost" className="w-full" onClick={handleCsv}>기록 표(CSV)로 내보내기</Button>
      <p className="text-xs text-muted-foreground">CSV는 엑셀·구글 시트에서 보는 용도이고, 복원은 백업 파일로만 됩니다.</p>
      {message && <p role="status" className="text-sm">{message}</p>}
    </div>
  );
}
