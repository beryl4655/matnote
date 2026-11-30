"use client";

import Link from "next/link";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { type Competition, buildIcs, daysBetween, deadlineDays, formatDateRange } from "@/lib/competitions";
import { localIsoDate } from "@/lib/date";
import { downloadIcsFile } from "@/lib/download";
import { cn } from "@/lib/utils";
import { FavoriteButton } from "@/components/FavoriteButton";
import { showToast } from "@/components/Toast";

// 접수 마감이 일주일 안이면 목록·상세 모두 주황으로 알린다.
export const URGENT_DEADLINE_DAYS = 7;

const shortDate = (iso: string) => `${Number(iso.slice(5, 7))}/${Number(iso.slice(8))}`;

function startLabel(c: Competition, today: string) {
  const days = daysBetween(today, c.startDate);
  return days > 0 ? `${days}일 남음` : days === 0 ? "오늘" : "진행 중";
}

function deadlineText(c: Competition, today: string) {
  const days = deadlineDays(c, today);
  if (days === null || !c.registrationDeadline) return "공식 페이지에서 확인";
  if (days < 0) return `접수 끝 (${shortDate(c.registrationDeadline)})`;
  return `${shortDate(c.registrationDeadline)}까지 · ${days === 0 ? "오늘 마감" : `${days}일 남음`}`;
}

function Row({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("min-w-0 leading-relaxed", className)}>{children}</dd>
    </>
  );
}

function Details({ c, today }: { c: Competition; today: string }) {
  const days = deadlineDays(c, today);
  const urgent = days !== null && days >= 0 && days <= URGENT_DEADLINE_DAYS;
  return (
    <dl className="mt-5 grid grid-cols-[2.5rem_1fr] gap-x-3 gap-y-2.5 text-sm">
      <Row label="접수" className={cn(urgent && "font-semibold text-amber-700 dark:text-amber-400")}>{deadlineText(c, today)}</Row>
      <Row label="형식">{c.format ?? "공지 없음 (도복·노기 목록에 모두 나와요)"}</Row>
      {c.divisions && <Row label="부문">{c.divisions}</Row>}
      <Row label="규정">
        {c.rules ?? "요강에 적혀 있지 않아요"}
        {c.rulesNote && <span className="mt-0.5 block text-[13px] text-muted-foreground">{c.rulesNote}</span>}
        {/* replace: 시트가 쌓은 뒤로 가기 칸을 덮어써, 규정 화면에서 뒤로 오면 대회 목록으로 온다 */}
        <Link replace href="/learn/?tab=rules#domestic-rules" className="flex min-h-11 items-center text-[13px] text-muted-foreground underline underline-offset-2">대회 규정 차이 알아보기 ›</Link>
      </Row>
      {c.organizer && <Row label="주최">{c.organizer}</Row>}
    </dl>
  );
}

// 캘린더 파일은 기기 안에서 만들어 바로 내려받는다. 공식 페이지는 누른 사람만 그 사이트로 넘어간다 (앱은 아무것도 보내지 않음).
function Actions({ c }: { c: Competition }) {
  const action = "flex min-h-12 flex-1 items-center justify-center rounded-xl border text-sm font-semibold active:bg-muted";
  return (
    // 좁은 폰에선 시트를 끝까지 내려야 버튼이 보였다 — 시트 바닥에 붙여 늘 보이게. 시트 아래 여백은 이 줄이 대신 채운다(이중 여백 방지).
    <div className="sticky bottom-0 -mx-5 -mb-[calc(1.5rem+env(safe-area-inset-bottom))] mt-2 flex items-center gap-2 bg-background px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
      <span className="rounded-xl border"><FavoriteButton kind="favoriteCompetitions" value={c.id} label={`${c.name} 관심 대회`} /></span>
      <button type="button" className={action} onClick={() => {
        downloadIcsFile(buildIcs(c, new Date().toISOString(), localIsoDate()), `${c.id}.ics`);
        // 파일만 조용히 받아지면 캘린더에 들어간 줄 안다 — 한 번 더 열어야 한다고 알려 준다.
        showToast("일정 파일을 받았어요. 파일을 열면 캘린더에 들어가요.");
      }}>캘린더에 추가</button>
      {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" className={cn(action, "border-foreground bg-foreground text-background")}>공식 페이지</a>}
    </div>
  );
}

// 대회 상세: 아래에서 올라오는 시트.
export function CompetitionSheet({ competition: c, today, onClose }: { competition: Competition | null; today: string; onClose: () => void }) {
  return (
    <BottomSheet open={c !== null} onClose={onClose} label={c?.name}>
      {c && (
        <>
          <p className="text-sm text-muted-foreground">{formatDateRange(c)} · {startLabel(c, today)}{c.tentative && " · 일정 미확정"}</p>
          {/* 열릴 때 첫 링크(규정 알아보기)에 포커스 테두리가 생기지 않게 제목으로 포커스를 보낸다 — 화면 읽기도 대회 이름부터 */}
          <h2 tabIndex={-1} autoFocus className="mt-1 text-xl font-bold leading-snug outline-none">{c.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{[c.city, c.venue].filter(Boolean).join(" · ") || "장소 미정"}</p>
          <Details c={c} today={today} />
          {c.note && <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-[13px] text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">{c.note}</p>}
          <Actions c={c} />
        </>
      )}
    </BottomSheet>
  );
}
