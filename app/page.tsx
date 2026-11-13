"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import { loadSettings } from "@/lib/backup";
import { BACKUP_REMINDER_DAYS, isBackupDue } from "@/lib/backupFormat";
import { BELT_LABELS } from "@/lib/record";
import { PageShell } from "@/components/PageShell";
import { DailyTechniqueCard, ExploreCard, UpcomingCompetitionsCard } from "@/components/home/HomeCards";
import { InstallCard } from "@/components/home/InstallCard";
import { ProfileForm } from "@/components/settings/ProfileForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DAYS_PER_WEEK = 7;

function weekStartIso() {
  const start = new Date();
  start.setDate(start.getDate() - DAYS_PER_WEEK);
  return localIsoDate(start);
}

// F-01: 첫 실행 시 벨트·그랄만 받는다.
function FirstRunSetup() {
  return (
    <PageShell title="매트노트">
      <Card>
        <CardHeader><CardTitle>벨트를 알려 주세요</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">이름·이메일은 받지 않습니다. 입력한 내용은 이 기기에만 저장됩니다.</p>
          <ProfileForm submitLabel="시작" />
        </CardContent>
      </Card>
    </PageShell>
  );
}

function BackupReminder({ neverBackedUp }: { neverBackedUp: boolean }) {
  return (
    <Link href="/settings/" className="mb-4 block rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
      {neverBackedUp ? "아직 백업하지 않았습니다." : `백업한 지 ${BACKUP_REMINDER_DAYS}일이 넘었습니다.`}{" "}
      기기를 잃어버리면 기록도 사라지니 설정에서 백업 파일을 저장하세요. →
    </Link>
  );
}

export default function HomePage() {
  const settings = useLiveQuery(loadSettings);
  const weekCount = useLiveQuery(() => db.sessions.where("date").aboveOrEqual(weekStartIso()).count());
  const sessionCount = useLiveQuery(() => db.sessions.count());

  if (settings === undefined) return null;
  if (settings === null) return <FirstRunSetup />;

  return (
    <PageShell title="매트노트">
      {isBackupDue(settings.lastBackupAt, new Date(), (sessionCount ?? 0) > 0) && <BackupReminder neverBackedUp={!settings.lastBackupAt} />}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>최근 7일 수련</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{weekCount ?? "-"}회</p>
          <p className="text-sm text-muted-foreground">{BELT_LABELS[settings.belt]} 벨트 · {settings.stripes}그랄</p>
        </CardContent>
      </Card>
      <Button asChild size="lg" className="w-full">
        <Link href="/record/">+ 기록하기</Link>
      </Button>
      <div className="mt-6">
        <InstallCard />
        {sessionCount === 0 && <ExploreCard />}
        <DailyTechniqueCard belt={settings.belt} today={localIsoDate()} />
        <UpcomingCompetitionsCard today={localIsoDate()} />
      </div>
    </PageShell>
  );
}
