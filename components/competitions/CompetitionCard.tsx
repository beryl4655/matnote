import { type Competition, buildIcs, dDayLabel, deadlineDays, deadlineLabel, formatDateRange } from "@/lib/competitions";
import { localIsoDate } from "@/lib/date";
import { downloadIcsFile } from "@/lib/download";
import { cn } from "@/lib/utils";
import { FavoriteButton } from "@/components/FavoriteButton";

function Chip({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return <span className={cn("rounded-full border px-2 py-0.5 text-xs", strong ? "border-foreground font-semibold" : "text-muted-foreground")}>{children}</span>;
}

// 접수 마감이 일주일 안이면 눈에 띄게, 이미 지났으면 흐리게 (지난 마감이 다른 표시와 똑같이 보이지 않게).
const URGENT_DEADLINE_DAYS = 7;

function DeadlineChip({ c, today }: { c: Competition; today: string }) {
  const days = deadlineDays(c, today);
  const label = deadlineLabel(c, today);
  if (days === null || !label) return null;
  if (days < 0) return <span className="rounded-full border border-dashed px-2 py-0.5 text-xs text-muted-foreground line-through">{label}</span>;
  if (days <= URGENT_DEADLINE_DAYS) return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-900/60 dark:text-amber-100">⏰ {label}</span>;
  return <Chip strong>{label}</Chip>;
}

const ACTION_CLASS = "flex min-h-11 items-center justify-center rounded-md border text-sm font-medium active:bg-muted";

// 캘린더 파일은 기기 안에서 만들어 바로 내려받는다. 폰이 캘린더 앱으로 열어 일정에 넣는다.
function downloadIcs(c: Competition) {
  downloadIcsFile(buildIcs(c, new Date().toISOString(), localIsoDate()), `${c.id}.ics`);
}

// 대회 페이지 버튼은 누른 사람만 그 사이트로 넘어간다 (앱은 아무것도 보내지 않음).
// 접수가 끝난 대회는 짧게 (구경·응원용으로 날짜·이름·공식 페이지만): 펼친 카드가 이어져 목록이 너무 길어지지 않게.
export function CompetitionCard({ competition: c, today }: { competition: Competition; today: string }) {
  const closed = (deadlineDays(c, today) ?? 0) < 0;
  return (
    // 검색 결과에서 이 대회로 바로 이동할 수 있게 id를 단다 (위쪽 고정 바에 가리지 않게 여백)
    <article id={c.id} className="scroll-mt-20 rounded-lg border p-3">
      <div className="-mr-2 -mt-2 flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{formatDateRange(c)}</p>
        <span className="flex shrink-0 items-center text-sm font-semibold">
          {dDayLabel(c, today)}
          <FavoriteButton kind="favoriteCompetitions" value={c.id} label={`${c.name} 관심 대회`} />
        </span>
      </div>
      <h3 className="mt-1 font-semibold leading-snug">{c.name}</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">{[c.city, c.venue].filter(Boolean).join(" · ") || "장소 확인 필요"}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {c.tentative && <Chip strong>일정 미확정</Chip>}
        <DeadlineChip c={c} today={today} />
        <Chip>{c.format ?? "도복·노기 확인 필요"}</Chip>
        {c.organizer && <Chip>{c.organizer}</Chip>}
      </div>
      {!closed && <Details c={c} />}
      {closed && c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" className="-ml-1 mt-1 flex min-h-11 items-center px-1 text-sm text-muted-foreground underline-offset-2 hover:underline">공식 페이지&nbsp;›</a>}
    </article>
  );
}

function Details({ c }: { c: Competition }) {
  return (
    <>
      {c.divisions && <p className="mt-2 text-xs text-muted-foreground">부문: {c.divisions}</p>}
      {c.rules
        ? <p className="mt-2 text-xs text-muted-foreground"><span className="font-semibold text-foreground">규정: {c.rules}</span>{c.rulesNote && ` — ${c.rulesNote}`}</p>
        : <p className="mt-2 text-xs text-muted-foreground">규정: 요강에 적혀 있지 않아요. 공식 페이지에서 확인하세요.</p>}
      {c.note && <p className="mt-2 rounded-md bg-amber-50 dark:bg-amber-950/60 px-2 py-1.5 text-xs text-amber-900 dark:text-amber-200">{c.note}</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => downloadIcs(c)} className={ACTION_CLASS}>캘린더에 추가</button>
        {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" className={ACTION_CLASS}>공식 페이지</a>}
      </div>
    </>
  );
}
