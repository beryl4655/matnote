"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { SETTINGS_ID, db } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import { downloadBlob } from "@/lib/download";
import { formatMinutes, topPracticed, trainingWeekStreak } from "@/lib/insights";
import { CARD_HEIGHT, CARD_WIDTH, type ShareCardData, drawShareCard } from "@/lib/shareCard";
import { useBadgeProgress } from "@/lib/badgeStats";
import { BELT_LABELS, MY_DOJO_NAME_MAX } from "@/lib/constants";
import type { Belt } from "@/lib/db";
import { PageShell } from "@/components/PageShell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// 이번 달 기록으로 카드에 들어갈 숫자를 모은다.
function useCardData(today: string): CardSource | null | undefined {
  const month = today.slice(0, 7);
  const badges = useBadgeProgress();
  const data = useLiveQuery(async () => {
    const [monthSessions, allDates, techniques, settings] = await Promise.all([
      db.sessions.where("date").between(`${month}-01`, `${month}-31`, true, true).toArray(),
      db.sessions.orderBy("date").keys() as Promise<string[]>,
      db.techniques.toArray(),
      db.settings.get(SETTINGS_ID),
    ]);
    const top = topPracticed(monthSessions, 1)[0];
    return {
      sessions: monthSessions.length,
      minutes: monthSessions.reduce((sum, s) => sum + s.durationMin, 0),
      streakWeeks: trainingWeekStreak(allDates, today, settings?.restWeeks),
      topTechnique: top ? techniques.find((t) => t.id === top.techniqueId)?.nameKo : undefined,
      belt: settings?.belt, stripes: settings?.stripes ?? 0,
    };
  }, [month, today]);
  if (!data || !badges) return undefined;
  if (data.sessions === 0) return null;
  return {
    monthLabel: `${Number(month.slice(5))}월`, sessions: data.sessions, timeLabel: formatMinutes(data.minutes), streakWeeks: data.streakWeeks,
    topTechnique: data.topTechnique, badges: badges.filter((b) => b.earned).length, totalBadges: badges.length,
    belt: data.belt, stripes: data.stripes,
  };
}

type CardSource = ShareCardData & { belt?: Belt; stripes: number };

// 카드에 띠·도장 이름을 넣을지는 사용자가 고른다 (기본은 둘 다 안 넣음). 도장 이름은 저장하지 않는다.
function ProfileOptions({ showBelt, onShowBelt, dojo, onDojo }: { showBelt: boolean; onShowBelt: (v: boolean) => void; dojo: string; onDojo: (v: string) => void }) {
  return (
    <fieldset className="mt-4 space-y-2 rounded-lg border p-3 text-sm">
      <legend className="px-1 font-medium">카드에 넣을 정보 (선택)</legend>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={showBelt} onChange={(e) => onShowBelt(e.target.checked)} className="size-5" />
        내 띠 보여 주기
      </label>
      <label className="block space-y-1">
        <span>도장 이름 (넣고 싶을 때만, 저장되지 않아요)</span>
        <Input value={dojo} maxLength={MY_DOJO_NAME_MAX} onChange={(e) => onDojo(e.target.value)} placeholder="예: 우리동네 주짓수" />
      </label>
    </fieldset>
  );
}

function profileLine(card: CardSource, showBelt: boolean, dojo: string) {
  const belt = showBelt && card.belt ? `${BELT_LABELS[card.belt]} 벨트${card.stripes > 0 ? ` ${card.stripes}그랄` : ""}` : "";
  return [belt, dojo.trim()].filter(Boolean).join(" · ") || undefined;
}

function toPng(canvas: HTMLCanvasElement) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
}

// 공유 카드: 기기 안에서 이미지를 만들고, 사용자가 고를 때만 휴대폰 공유창(또는 저장)으로 내보낸다.
export default function SharePage() {
  const today = localIsoDate();
  const card = useCardData(today);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [message, setMessage] = useState("");
  const [showBelt, setShowBelt] = useState(false);
  const [dojo, setDojo] = useState("");

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx && card) drawShareCard(ctx, { ...card, profileLine: profileLine(card, showBelt, dojo) });
  }, [card, showBelt, dojo]);

  async function share() {
    const blob = canvasRef.current && (await toPng(canvasRef.current));
    if (!blob) return;
    const file = new File([blob], `matnote-${today.slice(0, 7)}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch(() => undefined); // 사용자가 공유창을 닫아도 오류로 보지 않는다
      return;
    }
    downloadBlob(blob, file.name);
    setMessage("이미지를 저장했어요. 사진첩이나 파일에서 골라 공유하세요.");
  }

  if (card === undefined) return <PageShell title="기록 공유"><p className="loading-delayed text-muted-foreground">불러오는 중…</p></PageShell>;
  if (card === null) {
    return (
      <PageShell title="기록 공유">
        <p className="mb-4 text-muted-foreground">이번 달 기록이 아직 없어요. 수련을 기록하면 공유 카드가 만들어져요.</p>
        <Button asChild size="lg" className="w-full"><Link href="/record/">+ 기록하기</Link></Button>
      </PageShell>
    );
  }
  return (
    <PageShell title="기록 공유">
      <canvas ref={canvasRef} width={CARD_WIDTH} height={CARD_HEIGHT} aria-label={`${card.monthLabel} 수련 ${card.sessions}회 공유 카드`} className="h-auto w-full rounded-xl border" />
      <ProfileOptions showBelt={showBelt} onShowBelt={setShowBelt} dojo={dojo} onDojo={setDojo} />
      <Button size="lg" className="mt-4 w-full" onClick={share}>공유하기</Button>
      {message && <p role="status" className="mt-2 text-sm">{message}</p>}
      <p className="mt-3 pb-6 text-xs text-muted-foreground">이미지는 이 폰에서만 만들어져요. 공유를 누를 때만 내가 고른 곳으로 보내져요. 띠·도장 이름은 위에서 고를 때만 들어가요.</p>
    </PageShell>
  );
}
