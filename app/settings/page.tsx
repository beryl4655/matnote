"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { loadSettings } from "@/lib/settings";
import { COMPETITIONS } from "@/lib/competitionData";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";
import { PageShell } from "@/components/PageShell";
import { BackupSection } from "@/components/settings/BackupSection";
import { ProfileForm } from "@/components/settings/ProfileForm";
import { GoalForm } from "@/components/settings/GoalForm";
import { OfflineSection } from "@/components/settings/OfflineSection";
import { ThemeSelect } from "@/components/settings/ThemeSelect";
import { WipeSection } from "@/components/settings/WipeSection";
import { InstallCard } from "@/components/home/InstallCard";

const PRIVACY_POINTS = [
  "회원가입·로그인이 없고 이름·연락처를 묻지 않습니다.",
  "기록·즐겨찾기는 이 기기 안에만 저장되며 어떤 서버로도 보내지 않습니다.",
  "'내 주변 가까운 순'의 위치는 거리 계산에만 쓰고 저장하지 않습니다.",
  "지도·대회 공식 페이지 버튼은 누를 때만 그 사이트로 이동합니다.",
  "'캘린더에 추가'는 기기 안에서 일정 파일을 만들어 내 캘린더에 넣습니다.",
  "광고·방문 분석 도구를 쓰지 않습니다.",
];

const latest = (dates: string[]) => dates.sort().at(-1) ?? "-";

export default function SettingsPage() {
  const settings = useLiveQuery(loadSettings);
  if (settings === undefined) return <PageShell title="설정"><p className="loading-delayed text-muted-foreground">불러오는 중…</p></PageShell>;

  return (
    <PageShell title="설정">
      <div className="space-y-8">
        <section className="space-y-3">
          <h2 className="font-bold">내 벨트</h2>
          {/* 복원으로 벨트가 바뀌면 폼 초기값도 다시 읽도록 값 기준으로 key를 준다. */}
          <ProfileForm key={`${settings?.belt}-${settings?.stripes}`} initial={settings ?? undefined} />
        </section>
        {settings && (
          <section className="space-y-3">
            <h2 className="font-bold">수련 목표</h2>
            <GoalForm value={{ promotedAt: settings.promotedAt, weeklyGoal: settings.weeklyGoal }} />
            <p className="text-xs text-muted-foreground">정해 두면 홈에서 이번 주 달성도와 승급 후 수련 횟수를 보여 줍니다.</p>
          </section>
        )}
        <section className="space-y-3">
          <h2 className="font-bold">백업·복원</h2>
          <BackupSection lastBackupAt={settings?.lastBackupAt} />
        </section>
        <section className="space-y-3">
          <h2 className="font-bold">화면 테마</h2>
          <ThemeSelect />
        </section>
        <section className="space-y-2">
          <h2 className="font-bold">수련 알림</h2>
          <Link href="/reminders/" className="flex min-h-11 items-center justify-between rounded-lg border px-3 text-sm">휴대폰 캘린더로 수련 알림 받기 <span className="text-muted-foreground">›</span></Link>
        </section>
        <InstallCard />
        <section className="space-y-3">
          <h2 className="font-bold">오프라인 준비</h2>
          <OfflineSection />
        </section>
        <section className="space-y-2 text-sm text-muted-foreground">
          <h2 className="font-bold text-foreground">개인정보·데이터 안내</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            {PRIVACY_POINTS.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <p>브라우저 데이터를 지우거나 기기를 바꾸면 기록이 사라집니다. 정기적으로 백업 파일을 저장해 두세요.</p>
        </section>
        <section className="space-y-1 text-sm text-muted-foreground">
          <h2 className="font-bold text-foreground">앱에 담긴 정보</h2>
          <p>기술 교본 {TECHNIQUE_INDEX.length}개 · 대회 일정 {COMPETITIONS.length}개 · 전국 도장 정보 (도장 찾기)</p>
          <p>대회 일정 최종 확인 {latest(COMPETITIONS.map((c) => c.verifiedAt))} · 도장 정보 확인일은 각 도장 화면에 있습니다.</p>
          <Link href="/intro/" className="-ml-1 flex min-h-10 items-center px-1 font-medium text-foreground underline-offset-2 hover:underline">앱 소개 보기 ›</Link>
        </section>
        <section className="space-y-3 pb-4">
          <h2 className="font-bold">데이터 지우기</h2>
          <WipeSection />
        </section>
      </div>
    </PageShell>
  );
}
