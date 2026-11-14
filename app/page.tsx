"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import { loadSettings } from "@/lib/backup";
import { BACKUP_REMINDER_DAYS, isBackupDue } from "@/lib/backupFormat";
import { PageShell } from "@/components/PageShell";
import { DailyTechniqueCard, ExploreCard, UpcomingCompetitionsCard } from "@/components/home/HomeCards";
import { InstallCard } from "@/components/home/InstallCard";
import { TrainingCard } from "@/components/home/TrainingCard";
import { QuickLog } from "@/components/home/QuickLog";
import { ReviewCard } from "@/components/home/ReviewCard";
import { ProfileForm } from "@/components/settings/ProfileForm";
import { Intro, IntroFinal } from "@/components/intro/Intro";
import { Button } from "@/components/ui/button";

// F-01: 첫 실행 시 앱 소개(인트로) 뒤 벨트·그랄만 받는다. 저장되면 홈이 바로 그려지며 인트로가 사라진다.
function FirstRunSetup() {
  return (
    <Intro
      final={
        <IntroFinal title="벨트를 알려 주세요" desc="이름·이메일은 받지 않아요. 고른 내용은 이 폰에만 저장돼요.">
          <ProfileForm submitLabel="시작하기" stacked />
        </IntroFinal>
      }
    />
  );
}

function BackupReminder({ neverBackedUp }: { neverBackedUp: boolean }) {
  return (
    <Link href="/settings/" className="mb-4 block rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 p-3 text-sm text-amber-900 dark:text-amber-200">
      {neverBackedUp ? "아직 백업하지 않았습니다." : `백업한 지 ${BACKUP_REMINDER_DAYS}일이 넘었습니다.`}{" "}
      기기를 잃어버리면 기록도 사라지니 설정에서 백업 파일을 저장하세요. →
    </Link>
  );
}

export default function HomePage() {
  const settings = useLiveQuery(loadSettings);
  const sessionCount = useLiveQuery(() => db.sessions.count());

  if (settings === undefined) return null;
  if (settings === null) return <FirstRunSetup />;

  return (
    <PageShell title="매트노트">
      {isBackupDue(settings.lastBackupAt, new Date(), (sessionCount ?? 0) > 0) && <BackupReminder neverBackedUp={!settings.lastBackupAt} />}
      <TrainingCard settings={settings} today={localIsoDate()} />
      <Button asChild size="lg" className="w-full">
        <Link href="/record/">+ 기록하기</Link>
      </Button>
      <QuickLog />
      <div className="mt-6">
        <InstallCard />
        {sessionCount === 0 && <ExploreCard />}
        <ReviewCard favorites={settings.favoriteTechniques ?? []} today={localIsoDate()} />
        <DailyTechniqueCard belt={settings.belt} today={localIsoDate()} />
        <UpcomingCompetitionsCard today={localIsoDate()} starredIds={settings.favoriteCompetitions} />
      </div>
    </PageShell>
  );
}
