import { CHART_MONTHS, monthlyCounts } from "@/lib/insights";

const BAR_AREA_HEIGHT = 112;
const MIN_BAR_HEIGHT = 3;

// 최근 6개월 달마다 수련 횟수 막대. 막대 위에 숫자를 함께 적어 색만으로 읽지 않게 한다.
export function MonthlyChart({ dates, today }: { dates: string[]; today: string }) {
  const data = monthlyCounts(dates, today);
  const max = Math.max(...data.map((d) => d.count));
  if (max === 0) return null; // 6개월 동안 기록이 없으면 빈 막대만 보이므로 숨긴다
  const summary = data.map((d) => `${Number(d.month.slice(5))}월 ${d.count}회`).join(", ");
  return (
    <section className="mb-6">
      <h2 className="mb-3 font-bold">최근 {CHART_MONTHS}개월 수련</h2>
      <div role="img" aria-label={`월별 수련 횟수: ${summary}`} className="flex items-end gap-2 rounded-lg border px-3 pb-2 pt-3">
        {data.map((d, i) => {
          const current = i === data.length - 1;
          const height = d.count === 0 ? MIN_BAR_HEIGHT : Math.round((d.count / max) * BAR_AREA_HEIGHT);
          return (
            <div key={d.month} className="flex flex-1 flex-col items-center gap-1">
              {/* 0회인 달은 숫자를 비워 둔다 (칸 높이는 유지해 막대 바닥이 맞게) */}
              <span className="min-h-4 text-xs font-semibold">{d.count > 0 ? d.count : ""}</span>
              {/* 0회인 달은 회색 바닥선만: 기록이 있는 달처럼 보이지 않게 */}
              <div className={d.count === 0 ? "w-full rounded-t bg-muted" : current ? "w-full rounded-t bg-emerald-600" : "w-full rounded-t bg-emerald-600/40 dark:bg-emerald-400/45"} style={{ height }} />
              <span className={current ? "text-xs font-semibold" : "text-xs text-muted-foreground"}>{Number(d.month.slice(5))}월</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
