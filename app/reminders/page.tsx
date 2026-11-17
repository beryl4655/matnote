"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import { WEEKDAY_LABELS, buildPracticeReminderIcs, googleCalendarUrl } from "@/lib/reminders";
import { downloadIcsFile } from "@/lib/download";
import { markReminderAdded } from "@/lib/reminderPrompt";
import { SELECT_CLASS } from "@/components/ui/select-class";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BENEFITS = [
  { icon: "🥋", title: "수련 가는 날을 잊지 않아요", desc: "수련 30분 전에 알려 드려요." },
  { icon: "✍️", title: "배운 걸 바로 기록해요", desc: "알림을 누르면 기록 화면이 열려요." },
  { icon: "🏆", title: "대회 접수 마감을 놓치지 않아요", desc: "대회의 '캘린더에 추가'에 마감 알림이 들어 있어요." },
];
const TIMES = Array.from({ length: 38 }, (_, i) => `${String(5 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`); // 05:00~23:30
const DURATIONS = [60, 90, 120];
const DEFAULT_DAYS = [1, 3, 5];
const RECENT_DAYS = 60;
const TOP_DAYS = 3;

// 최근 기록에서 자주 수련한 요일을 기본값으로 (없으면 월·수·금).
function useUsualDays() {
  const from = new Date(Date.now() - RECENT_DAYS * 86_400_000).toISOString().slice(0, 10);
  return useLiveQuery(async () => {
    const dates = (await db.sessions.where("date").aboveOrEqual(from).keys()) as string[];
    const counts = new Map<number, number>();
    dates.forEach((d) => { const w = new Date(Date.parse(d)).getUTCDay(); counts.set(w, (counts.get(w) ?? 0) + 1); });
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, TOP_DAYS).map(([w]) => w);
    return top.length > 0 ? top : DEFAULT_DAYS;
  }, [from]);
}

function Benefits({ onNext }: { onNext: () => void }) {
  return (
    <>
      <span aria-hidden className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-3xl">🔔</span>
      <h2 className="mb-5 text-2xl font-bold">알림을 받으면<br />이런 점이 좋아요</h2>
      <ul className="mb-6 space-y-4">
        {BENEFITS.map((b) => (
          <li key={b.title} className="flex items-start gap-4">
            <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-xl">{b.icon}</span>
            <span><span className="block font-semibold">{b.title}</span><span className="block text-sm text-muted-foreground">{b.desc}</span></span>
          </li>
        ))}
      </ul>
      <p className="mb-6 rounded-lg bg-muted p-3 text-sm text-muted-foreground">매트노트는 서버가 없어요. 대신 <b className="text-foreground">휴대폰 캘린더</b>가 알려 줘서 개인정보가 밖으로 나가지 않아요.</p>
      <Button size="lg" className="w-full" onClick={onNext}>알림 설정하기</Button>
    </>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("min-h-11 flex-1 rounded-lg border text-sm font-medium", on ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
      {children}
    </button>
  );
}

function Setup({ initialDays }: { initialDays: number[] }) {
  const [days, setDays] = useState(initialDays);
  const [time, setTime] = useState("19:30");
  const [duration, setDuration] = useState(90);
  const [added, setAdded] = useState(false);
  const toggle = (d: number) => setDays((v) => (v.includes(d) ? v.filter((x) => x !== d) : [...v, d]));

  const reminder = { days, time, durationMin: duration };
  const isAndroid = typeof navigator !== "undefined" && /Android/.test(navigator.userAgent);

  function addFile() {
    downloadIcsFile(buildPracticeReminderIcs(reminder, localIsoDate(), new Date().toISOString(), location.origin), "matnote-practice.ics");
    markReminderAdded();
    setAdded(true);
  }

  // 구글 캘린더 "일정 추가" 화면으로 이동 (새 창). 앱은 아무것도 보내지 않고, 고른 요일·시간만 주소에 담긴다.
  function addGoogle() {
    window.open(googleCalendarUrl(reminder, localIsoDate(), location.origin), "_blank", "noopener,noreferrer");
    markReminderAdded();
    setAdded(true);
  }

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold">언제 수련하세요?</h2>
      <div><p className="mb-2 text-sm font-medium">요일</p><div className="flex gap-1">{WEEKDAY_LABELS.map((l, d) => <Chip key={l} on={days.includes(d)} onClick={() => toggle(d)}>{l}</Chip>)}</div></div>
      <label className="block space-y-2 text-sm font-medium">시작 시간
        <select name="start-time" className={SELECT_CLASS} value={time} onChange={(e) => setTime(e.target.value)}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <div><p className="mb-2 text-sm font-medium">수련 시간</p><div className="flex gap-1">{DURATIONS.map((m) => <Chip key={m} on={duration === m} onClick={() => setDuration(m)}>{m}분</Chip>)}</div></div>
      <div className={cn("flex gap-2", isAndroid ? "flex-col-reverse" : "flex-col")}>
        <Button size="lg" className="w-full" variant={isAndroid ? "outline" : "default"} disabled={days.length === 0} onClick={addFile}>캘린더에 수련 알림 추가</Button>
        <Button size="lg" className="w-full" variant={isAndroid ? "default" : "outline"} disabled={days.length === 0} onClick={addGoogle}>구글 캘린더에 추가</Button>
      </div>
      {added
        ? <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">캘린더 앱에서 &apos;추가&apos;를 누르면 끝이에요. 요일·시간은 캘린더에서 바꾸거나 지울 수 있어요.</p>
        : <p className="text-sm text-muted-foreground">수련 30분 전에 휴대폰 캘린더가 알려 드려요. 구글 캘린더를 쓰면 &apos;구글 캘린더에 추가&apos;를 눌러 주세요(알림은 구글 캘린더 기본 설정을 따라요).</p>}
    </div>
  );
}

// 알림 허용을 바로 묻지 않고, 좋은 점을 먼저 보여 준 뒤 설정하게 한다.
export default function RemindersPage() {
  const [step, setStep] = useState<"benefits" | "setup">("benefits");
  const usualDays = useUsualDays();
  return (
    <PageShell title="수련 알림">
      {step === "benefits" || !usualDays ? <Benefits onNext={() => setStep("setup")} /> : <Setup initialDays={usualDays} />}
      <div className="pb-6" />
    </PageShell>
  );
}
