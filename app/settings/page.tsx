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
import { SampleDataSection } from "@/components/settings/SampleDataSection";
import { InstallCard } from "@/components/home/InstallCard";
import { ShareAppSection } from "@/components/settings/ShareAppSection";

const PRIVACY_POINTS = [
  "회원가입·로그인이 없고 이름·연락처를 묻지 않아요.",
  "기록·즐겨찾기는 이 기기 안에만 저장되고, 자동으로 어떤 서버에도 보내지 않아요. 아래 버튼을 직접 누를 때만 적힌 정보가 그 서비스로 전달돼요.",
  "매트노트는 위치를 받지 않아요. 도장 찾기의 지도 버튼을 누를 때만 '주짓수' 또는 내가 적은 도장 이름이 카카오맵·네이버지도 검색어로 전달돼요.",
  "대회 공식 페이지·영상 링크는 누를 때만 그 사이트로 이동해요.",
  "'캘린더에 추가'는 기기 안에서 일정 파일을 만들어요. '구글 캘린더에 추가'를 누르면 고른 요일·시작 시간·수련 시간, 매주 반복 설정, 일정 제목과 매트노트 기록 화면 주소가 구글 캘린더 화면으로 전달돼요.",
  "'공유하기'를 누르면 이번 달 수련 횟수·시간, 연속 수련 주, 가장 많이 한 기술, 업적 수가 담긴 카드 그림이 내가 고른 앱으로만 전달돼요.",
  "광고·방문 분석 도구를 쓰지 않아요.",
];

// 저장값을 읽는 동안 자리만 잡아 두는 빈칸 (실제 칸과 높이를 맞춰 화면이 밀리지 않게)
const PROFILE_PLACEHOLDER = "h-16";
const GOAL_PLACEHOLDER = "h-[9.25rem]";
const BACKUP_PLACEHOLDER = "h-44";

const latest = (dates: string[]) => dates.sort().at(-1) ?? "-";

export default function SettingsPage() {
  const settings = useLiveQuery(loadSettings);
  // 기기 저장소를 읽는 동안에도 화면 전체를 비우지 않는다: 저장값이 필요한 칸만 같은 높이의 빈자리로 두고 나머지는 바로 그린다.
  const loaded = settings !== undefined;

  return (
    <PageShell title="설정">
      <div className="space-y-8">
        <SampleDataSection />
        <section className="space-y-3">
          <h2 className="font-bold">내 벨트</h2>
          {/* 복원으로 벨트가 바뀌면 폼 초기값도 다시 읽도록 값 기준으로 key를 준다. */}
          {loaded ? <ProfileForm belt={settings?.belt ?? "white"} stripes={settings?.stripes ?? 0} /> : <div className={PROFILE_PLACEHOLDER} />}
        </section>
        <section className="space-y-3">
          <h2 className="font-bold">수련 목표</h2>
          {loaded ? <GoalForm value={{ promotedAt: settings?.promotedAt, weeklyGoal: settings?.weeklyGoal }} /> : <div className={GOAL_PLACEHOLDER} />}
          <p className="text-xs text-muted-foreground">정해 두면 홈에서 이번 주 달성도와 승급 후 수련 횟수를 보여 줘요.</p>
        </section>
        <section className="space-y-3">
          <h2 className="font-bold">백업·복원</h2>
          {loaded ? <BackupSection lastBackupAt={settings?.lastBackupAt} /> : <div className={BACKUP_PLACEHOLDER} />}
        </section>
        <section className="space-y-3">
          <h2 className="font-bold">화면 테마</h2>
          <ThemeSelect />
        </section>
        <section className="space-y-2">
          <h2 className="font-bold">수련 알림</h2>
          <Link href="/reminders/" className="flex min-h-11 items-center justify-between rounded-lg border px-3 text-sm">휴대폰 캘린더로 수련 알림 받기 <span className="text-muted-foreground">›</span></Link>
        </section>
        <section className="space-y-3">
          <h2 className="font-bold">친구에게 알리기</h2>
          <ShareAppSection />
        </section>
        <InstallCard />
        <section className="space-y-3">
          <h2 className="font-bold">오프라인 준비</h2>
          <OfflineSection />
        </section>
        <section className="space-y-2 text-sm text-muted-foreground">
          <h2 className="font-bold text-foreground">개인정보·데이터 안내</h2>
          {/* 핵심 한 줄과 데이터 경고는 늘 보이고, 버튼별 전달 내용은 궁금한 사람만 펼쳐 본다 */}
          <p>가입·로그인이 없고, 기록은 이 폰 안에만 저장돼요. 매트노트는 어떤 서버에도 기록을 보내지 않아요.</p>
          <details className="group">
            <summary className="-ml-1 flex min-h-11 cursor-pointer list-none items-center px-1 font-medium text-foreground [&::-webkit-details-marker]:hidden">
              자세히 보기 <span className="ml-1 transition-transform group-open:rotate-90">›</span>
            </summary>
            <ul className="mt-1 list-disc space-y-1.5 pl-5">
              {PRIVACY_POINTS.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </details>
          <p>브라우저 데이터를 지우거나 기기를 바꾸면 기록이 사라져요. 정기적으로 백업 파일을 저장해 두세요.</p>
        </section>
        <section className="space-y-1 text-sm text-muted-foreground">
          <h2 className="font-bold text-foreground">앱에 담긴 정보</h2>
          <p>기술 교본 {TECHNIQUE_INDEX.length}개 · 대회 일정 {COMPETITIONS.length}개</p>
          <p>대회 일정 최종 확인 {latest(COMPETITIONS.map((c) => c.verifiedAt))} · 도장 찾기는 지도 앱으로 연결해요.</p>
          <p>앱 버전: {process.env.NEXT_PUBLIC_BUILD_TIME} 업데이트</p>
          <Link href="/intro/" className="-ml-1 flex min-h-11 items-center px-1 font-medium text-foreground underline-offset-2 hover:underline">앱 소개 보기&nbsp;›</Link>
        </section>
        <section className="space-y-3 pb-4">
          <h2 className="font-bold">데이터 지우기</h2>
          <WipeSection />
        </section>
      </div>
    </PageShell>
  );
}
