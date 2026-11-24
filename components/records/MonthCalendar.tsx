import { localIsoDate } from "@/lib/date";

const WEEKDAYS =["일", "월", "화", "수", "목", "금", "토"];

interface MonthCalendarProps {
  month: string; // YYYY-MM
  activeDates: Set<string>;
  selectedDate: string | null;
  onSelect: (date: string | null) => void;
}

function buildCells(month: string) {
  const [year, monthNo] = month.split("-").map(Number);
  const leadingBlanks = new Date(year, monthNo - 1, 1).getDay();
  const daysInMonth = new Date(year, monthNo, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
  return [...Array<null>(leadingBlanks).fill(null), ...days];
}

// 수련한 날만 강조하고, 오늘은 테두리로 위치만 알려 준다. 날짜를 누르면 그날 기록만 보고, 다시 누르면 해제한다.
export function MonthCalendar({ month, activeDates, selectedDate, onSelect }: MonthCalendarProps) {
  const today = localIsoDate();
  return (
    <div className="grid grid-cols-[repeat(7,minmax(0,1fr))] gap-1 text-center text-sm">
      {WEEKDAYS.map((w) => <span key={w} className="text-xs text-muted-foreground">{w}</span>)}
      {buildCells(month).map((date, i) => {
        if (!date) return <span key={`blank-${i}`} />;
        const active = activeDates.has(date);
        const selected = date === selectedDate;
        const isToday = date === today;
        return (
          <button key={date} type="button" disabled={!active} aria-pressed={selected} aria-current={isToday ? "date" : undefined}
            aria-label={`${Number(date.slice(8))}일${isToday ? " 오늘" : ""}${active ? " 수련" : ""}`}
            onClick={() => onSelect(selected ? null : date)}
            className={`aspect-square min-h-11 min-w-0 rounded-md ${selected ? "bg-primary text-primary-foreground" : active ? "bg-emerald-600/15 font-bold text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-200" : "text-muted-foreground"} ${isToday ? "ring-1 ring-foreground/40" : ""} ${date > today ? "opacity-40" : ""}`}>
            {Number(date.slice(8))}
          </button>
        );
      })}
    </div>
  );
}
