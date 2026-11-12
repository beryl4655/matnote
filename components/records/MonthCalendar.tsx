const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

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

// 수련한 날만 강조. 날짜를 누르면 그날 기록만 보고, 다시 누르면 해제한다.
export function MonthCalendar({ month, activeDates, selectedDate, onSelect }: MonthCalendarProps) {
  return (
    <div className="grid grid-cols-7 gap-1 text-center text-sm">
      {WEEKDAYS.map((w) => <span key={w} className="text-xs text-muted-foreground">{w}</span>)}
      {buildCells(month).map((date, i) => {
        if (!date) return <span key={`blank-${i}`} />;
        const active = activeDates.has(date);
        const selected = date === selectedDate;
        return (
          <button key={date} type="button" disabled={!active} aria-pressed={selected}
            aria-label={`${Number(date.slice(8))}일${active ? " 수련" : ""}`}
            onClick={() => onSelect(selected ? null : date)}
            className={`aspect-square rounded-md ${selected ? "bg-primary text-primary-foreground" : active ? "bg-muted font-bold" : "text-muted-foreground"}`}>
            {Number(date.slice(8))}
          </button>
        );
      })}
    </div>
  );
}
