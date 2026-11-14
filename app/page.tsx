"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import { BACKUP_REMINDER_DAYS, isBackupDue } from "@/lib/backupFormat";
import { ensureSettings, loadSettings } from "@/lib/settings";
import { PageShell } from "@/components/PageShell";
import { FirstAction } from "@/components/home/FirstAction";
import { QuizCard } from "@/components/home/QuizCard";
import { NewBadge } from "@/components/home/NewBadge";
import { ReminderPrompt } from "@/components/home/ReminderPrompt";
import { QuickLog } from "@/components/home/QuickLog";
import { TrainingCard } from "@/components/home/TrainingCard";
import { Button } from "@/components/ui/button";

// 첫 기록 직후엔 홈을 단순하게 두고, 잃을 만한 기록이 쌓이면(3회~) 백업을 권한다.
const BACKUP_NUDGE_MIN_RECORDS = 3;

function BackupReminder({ neverBackedUp }: { neverBackedUp: boolean }) {
  return (
    <Link href="/settings/" className="mb-4 block rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 p-3 text-sm text-amber-900 dark:text-amber-200">
      {neverBackedUp ? "아직 백업하지 않았습니다." : `백업한 지 ${BACKUP_REMINDER_DAYS}일이 넘었습니다.`}{" "}
      기기를 잃어버리면 기록도 사라지니 설정에서 백업 파일을 저장하세요. →
    </Link>
  );
}

// 홈은 "기록"에만 집중한다: 이번 주 수련 → 기록하기 → 오늘 할 것(퀴즈) 하나. 대회·추천 등은 각 메뉴에 있다.
export default function HomePage() {
  const settings = useLiveQuery(loadSettings);
  const sessionCount = useLiveQuery(() => db.sessions.count());

  useEffect(() => {
    if (settings === null) ensureSettings();
  }, [settings]);

  if (!settings || sessionCount === undefined) return null;
  if (sessionCount === 0) return <FirstAction />;

  const today = localIsoDate();
  return (
    <PageShell title="매트노트">
      {isBackupDue(settings.lastBackupAt, new Date(), sessionCount >= BACKUP_NUDGE_MIN_RECORDS) && <BackupReminder neverBackedUp={!settings.lastBackupAt} />}
      <NewBadge />
      <TrainingCard settings={settings} today={today} />
      <Button asChild size="lg" className="w-full">
        <Link href="/record/">+ 기록하기</Link>
      </Button>
      <QuickLog />
      <ReminderPrompt />
      <QuizCard today={today} />
    </PageShell>
  );
}
