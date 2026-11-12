"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { loadSettings } from "@/lib/backup";
import { PageShell } from "@/components/PageShell";
import { BackupSection } from "@/components/settings/BackupSection";
import { ProfileForm } from "@/components/settings/ProfileForm";

export default function SettingsPage() {
  const settings = useLiveQuery(loadSettings);
  if (settings === undefined) return <PageShell title="설정"><p className="text-muted-foreground">불러오는 중…</p></PageShell>;

  return (
    <PageShell title="설정">
      <div className="space-y-8">
        <section className="space-y-3">
          <h2 className="font-bold">내 벨트</h2>
          {/* 복원으로 벨트가 바뀌면 폼 초기값도 다시 읽도록 값 기준으로 key를 준다. */}
          <ProfileForm key={`${settings?.belt}-${settings?.stripes}`} initial={settings ?? undefined} />
        </section>
        <section className="space-y-3">
          <h2 className="font-bold">백업·복원</h2>
          <BackupSection lastBackupAt={settings?.lastBackupAt} />
        </section>
        <section className="space-y-2 text-sm text-muted-foreground">
          <h2 className="font-bold text-foreground">데이터 보관 안내</h2>
          <p>모든 기록은 이 기기의 브라우저 안에만 저장되며, 어떤 서버로도 보내지 않습니다.</p>
          <p>브라우저 데이터를 지우거나 기기를 바꾸면 기록이 사라집니다. 정기적으로 백업 파일을 저장해 두세요.</p>
        </section>
      </div>
    </PageShell>
  );
}
