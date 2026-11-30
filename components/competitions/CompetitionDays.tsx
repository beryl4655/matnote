import { type Competition, deadlineDays } from "@/lib/competitions";
import { cn } from "@/lib/utils";
import { URGENT_DEADLINE_DAYS } from "@/components/competitions/CompetitionSheet";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const weekday = (iso: string) => WEEKDAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()];
const shortDate = (iso: string) => `${Number(iso.slice(5, 7))}/${Number(iso.slice(8))}`;

// 목록 둘째 줄: 도시 · 마감일. 숫자가 겹치지 않게 D-숫자 대신 날짜로 쓰고, 일주일 안 마감만 주황으로.
function SubLine({ c, today, dim }: { c: Competition; today: string; dim: boolean }) {
  const days = deadlineDays(c, today);
  const urgent = days !== null && days >= 0 && days <= URGENT_DEADLINE_DAYS;
  const deadline = !dim && c.registrationDeadline ? `${shortDate(c.registrationDeadline)} 마감` : null;
  return (
    <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
      {c.tentative && "일정 미확정 · "}{c.city ?? "장소 미정"}
      {deadline && <> · <span className={cn(urgent && "font-semibold text-amber-700 dark:text-amber-400")}>{deadline}</span></>}
    </span>
  );
}

function groupByDay(list: Competition[]) {
  const days = new Map<string, Competition[]>();
  list.forEach((c) => days.set(c.startDate, [...(days.get(c.startDate) ?? []), c]));
  return [...days];
}

// 같은 날 열리는 대회는 날짜 하나 아래로 묶는다 (주말에 몰려서 날짜가 반복되면 숫자만 많아 보인다).
// dim: 접수가 끝난 대회 (구경·응원용으로 흐리게).
export function CompetitionDays({ list, today, dim = false, starred, onOpen }: { list: Competition[]; today: string; dim?: boolean; starred: string[]; onOpen: (c: Competition) => void }) {
  let month = "";
  return (
    <div>
      {groupByDay(list).map(([date, items]) => {
        const showMonth = date.slice(0, 7) !== month;
        month = date.slice(0, 7);
        return (
          <section key={date}>
            {showMonth && <h2 className="pb-1 pt-5 text-[13px] font-semibold text-muted-foreground">{Number(date.slice(5, 7))}월</h2>}
            <div className="flex gap-3.5 py-1.5">
              <p className={cn("w-8 shrink-0 pt-2 text-center leading-tight", dim && "text-muted-foreground/70")}>
                <span className="block text-xl font-bold">{Number(date.slice(8))}</span>
                <span className="text-xs text-muted-foreground">{weekday(date)}</span>
              </p>
              <ul className="min-w-0 flex-1 divide-y border-l pl-3.5">
                {items.map((c) => (
                  <li key={c.id} id={c.id} className="scroll-mt-24">
                    <button type="button" onClick={() => onOpen(c)} className="block min-h-14 w-full py-2 text-left active:bg-muted/60">
                      {/* 이름이 길어 비슷한 대회끼리 구분이 안 돼 두 줄까지 보여 준다 */}
                      <span className={cn("line-clamp-2 text-[15px] font-medium leading-snug", dim && "text-muted-foreground")}>
                        {starred.includes(c.id) && <><span aria-hidden className="mr-1 text-amber-600 dark:text-amber-400">★</span><span className="sr-only">관심 대회, </span></>}{c.name}
                      </span>
                      <SubLine c={c} today={today} dim={dim} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}
    </div>
  );
}
