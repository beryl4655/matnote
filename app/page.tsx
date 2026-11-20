"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { koreanDate, localIsoDate } from "@/lib/date";
import { BACKUP_REMINDER_DAYS, isBackupDue } from "@/lib/backupDue";
import { ensureSettings, loadSettings } from "@/lib/settings";
import { loadRecordStats } from "@/lib/badgeStats";
import { loadFrequentTechniques, loadRecordDefaults } from "@/lib/recordStore";
import { db } from "@/lib/db";
import { DAYS_PER_WEEK, isRecapDay, lastWeekSummary, shiftDays, weekStart } from "@/lib/insights";
import { PageShell } from "@/components/PageShell";
import { FirstAction } from "@/components/home/FirstAction";
import { HomeShortcuts } from "@/components/home/HomeShortcuts";
import { NewBadge } from "@/components/home/NewBadge";
import { ReminderPrompt } from "@/components/home/ReminderPrompt";
import { OpenMatCard } from "@/components/home/OpenMatCard";
import { BasicsCard, loadNextBasic } from "@/components/home/BasicsCard";
import { QuickLog } from "@/components/home/QuickLog";
import { TrainingCard } from "@/components/home/TrainingCard";
import { type Recap, WeeklyRecap } from "@/components/home/WeeklyRecap";
import { Button } from "@/components/ui/button";

// 첫 기록 직후엔 홈을 단순하게 두고, 잃을 만한 기록이 쌓이면(3회~) 백업을 권한다.
const BACKUP_NUDGE_MIN_RECORDS = 3;

function BackupReminder({ neverBackedUp }: { neverBackedUp: boolean }) {
  return (
    <Link href="/settings/" className="mb-4 block rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 p-3 text-sm text-amber-900 dark:text-amber-200">
      {neverBackedUp ? "아직 백업하지 않았어요." : `백업한 지 ${BACKUP_REMINDER_DAYS}일이 넘었어요.`}{" "}
      기기를 잃어버리면 기록도 사라지니 설정에서 백업 파일을 저장하세요. →
    </Link>
  );
}

// 홈은 "기록" 중심: 이번 주 수련 → 기록하기 → 자주 가는 메뉴 바로가기(대회·퀴즈·도장·커뮤니티).
// 홈 카드들이 쓸 기록을 한 번에 읽는다. 카드마다 따로 읽으면 몇 번에 나눠 그려져 화면이 튀어 보인다.
const QUICK_PICK_COUNT = 4;

async function loadHome() {
  const [settings, stats, defaults, recap, quick] = await Promise.all([loadSettings(), loadRecordStats(), loadRecordDefaults(), loadRecap(localIsoDate()), loadFrequentTechniques(QUICK_PICK_COUNT)]);
  const nextBasic = settings?.belt === "white" ? await loadNextBasic() : undefined; // 흰띠일 때만 읽는다
  return { settings, stats, defaults, recap, quick, nextBasic };
}

// 월·화요일에만 지난주 요약을 만든다 (그 외 요일은 null).
async function loadRecap(today: string): Promise<Recap | null> {
  if (!isRecapDay(today)) return null;
  const recent = await db.sessions.where("date").aboveOrEqual(shiftDays(weekStart(today), -DAYS_PER_WEEK)).toArray();
  const last = lastWeekSummary(recent, today);
  const learned = (await db.techniques.bulkGet(last.techniqueIds)).flatMap((t) => (t ? [t.nameKo] : []));
  return { count: last.count, minutes: last.minutes, learned, hasThisWeek: recent.some((s) => s.date >= weekStart(today)) };
}

export default function HomePage() {
  const data = useLiveQuery(loadHome);
  const settings = data?.settings;

  useEffect(() => {
    if (settings === null) ensureSettings();
  }, [settings]);

  if (!data || !settings) return null;
  const { stats, defaults, recap, quick } = data;
  const sessionCount = stats.sessions;
  if (sessionCount === 0) return <FirstAction />;

  const today = localIsoDate();
  return (
    <PageShell title="매트노트" heading={koreanDate(today)}>
      {/* 화면 확인용 예시 기록은 잃어도 되므로 백업 권유 횟수에서 뺀다 */}
      {isBackupDue(settings.lastBackupAt, new Date(), sessionCount - (settings.sampleRecords?.length ?? 0) >= BACKUP_NUDGE_MIN_RECORDS) && <BackupReminder neverBackedUp={!settings.lastBackupAt} />}
      <NewBadge stats={stats} />
      <TrainingCard settings={settings} today={today} dates={stats.dates} />
      <Button asChild size="lg" className="w-full">
        <Link href="/record/">+ 기록하기</Link>
      </Button>
      <QuickLog defaults={defaults} todayCount={stats.dates.filter((d) => d === today).length} quick={quick} />
      <HomeShortcuts today={today} />
      <OpenMatCard dojos={settings.myDojos ?? []} today={today} />
      {data.nextBasic && <BasicsCard data={data.nextBasic} />}
      {/* 월·화 지난주 정리는 기록하기 버튼 아래에 둔다 — 첫 화면에서 기록하기가 밀려나지 않게 */}
      {recap && <WeeklyRecap recap={recap} today={today} />}
      <ReminderPrompt />
    </PageShell>
  );
}
