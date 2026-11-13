import { type Competition, buildIcs, dDayLabel, deadlineLabel, formatDateRange } from "@/lib/competitions";
import { cn } from "@/lib/utils";
import { FavoriteButton } from "@/components/FavoriteButton";

function Chip({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return <span className={cn("rounded-full border px-2 py-0.5 text-xs", strong ? "border-foreground font-semibold" : "text-muted-foreground")}>{children}</span>;
}

const ACTION_CLASS = "flex min-h-11 items-center justify-center rounded-md border text-sm font-medium active:bg-muted";

// 캘린더 파일은 기기 안에서 만들어 바로 내려받는다. 폰이 캘린더 앱으로 열어 일정에 넣는다.
function downloadIcs(c: Competition) {
  const blob = new Blob([buildIcs(c, new Date().toISOString())], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${c.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

// 대회 페이지 버튼은 누른 사람만 그 사이트로 넘어간다 (앱은 아무것도 보내지 않음).
export function CompetitionCard({ competition: c, today }: { competition: Competition; today: string }) {
  const deadline = deadlineLabel(c, today);
  return (
    <article className="rounded-lg border p-3">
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
        {deadline && <Chip strong={deadline !== "접수 마감"}>{deadline}</Chip>}
        <Chip>{c.format ?? "도복·노기 확인 필요"}</Chip>
        {c.organizer && <Chip>{c.organizer}</Chip>}
      </div>
      {c.divisions && <p className="mt-2 text-xs text-muted-foreground">부문: {c.divisions}</p>}
      {c.note && <p className="mt-2 rounded-md bg-amber-50 dark:bg-amber-950/60 px-2 py-1.5 text-xs text-amber-900 dark:text-amber-200">{c.note}</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => downloadIcs(c)} className={ACTION_CLASS}>캘린더에 추가</button>
        {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" className={ACTION_CLASS}>공식 페이지</a>}
      </div>
    </article>
  );
}
