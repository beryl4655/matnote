import { useId } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { db, type Belt } from "@/lib/db";
import { MAX_STRIPES } from "@/lib/constants";
import { koreanDate } from "@/lib/date";
import { shiftDays } from "@/lib/insights";
import { showToast } from "@/components/Toast";

// 이번 주(월~일)를 내 띠 한 줄로 그린다: 간 날 칸만 띠 색으로 채우고, 오른쪽 끝은 실제 띠처럼 랭크바·그랄·띠 끝.
const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"];
const SEG_W = 41;
const BODY_W = SEG_W * DAY_LABELS.length; // 287
const BAR_W = 52;
const TIP_W = 19;
const VIEW_W = BODY_W + BAR_W + TIP_W;
const TOP = 6;
const BELT_H = 34;
const TAPE_W = 6;
const TAPE_GAP = 5;
const STITCH_YS = [12, 18, 23, 28, 34];
const PLUS_HALF = 5;

// 실제 띠 색. 검은띠는 랭크바가 빨간색이다.
const BELT_COLORS: Record<Belt, { fill: string; check: string; bar: string }> = {
  white: { fill: "#ffffff", check: "#171717", bar: "#111111" },
  blue: { fill: "#1d4ed8", check: "#ffffff", bar: "#111111" },
  purple: { fill: "#7e22ce", check: "#ffffff", bar: "#111111" },
  brown: { fill: "#7c4a1e", check: "#ffffff", bar: "#111111" },
  black: { fill: "#0a0a0a", check: "#ffffff", bar: "#dc2626" },
};

// canAdd: 아직 기록 없는 오늘·지난 요일 — 눌러서 그날 기록을 쓸 수 있다는 표시로 연한 + 를 그린다.
function Segment({ index, trained, isToday, canAdd, color }: { index: number; trained: boolean; isToday: boolean; canAdd: boolean; color: (typeof BELT_COLORS)[Belt] }) {
  const x = index * SEG_W;
  const cx = x + SEG_W / 2;
  const cy = TOP + BELT_H / 2;
  return (
    <g>
      {/* 안 간 날은 빈 천: 밝은 화면에선 연회색, 어두운 화면에선 검은띠와도 구분되게 중간 회색 */}
      <rect x={x} y={TOP} width={SEG_W} height={BELT_H} fill={trained ? color.fill : undefined} className={trained ? undefined : "fill-neutral-200 dark:fill-neutral-600"} />
      {trained && <path d={`M${cx - 7} ${cy} l5 5 l9 -10`} fill="none" stroke={color.check} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
      {canAdd && <path d={`M${cx - PLUS_HALF} ${cy} h${PLUS_HALF * 2} M${cx} ${cy - PLUS_HALF} v${PLUS_HALF * 2}`} className="stroke-neutral-400 dark:stroke-neutral-300" strokeWidth={2} strokeLinecap="round" />}
      {isToday && <rect x={x + 1.5} y={TOP + 1.5} width={SEG_W - 3} height={BELT_H - 3} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" />}
    </g>
  );
}

function RankBar({ stripes, color }: { stripes: number; color: (typeof BELT_COLORS)[Belt] }) {
  const tapes = Math.min(stripes, MAX_STRIPES);
  return (
    <g>
      <rect x={BODY_W} y={TOP} width={BAR_W} height={BELT_H} fill={color.bar} />
      {Array.from({ length: tapes }, (_, i) => (
        <rect key={i} x={BODY_W + 6 + i * (TAPE_W + TAPE_GAP)} y={TOP} width={TAPE_W} height={BELT_H} fill="#f5f5f5" />
      ))}
      <rect x={BODY_W + BAR_W} y={TOP} width={TIP_W} height={BELT_H} fill={color.fill} />
    </g>
  );
}

const DAY_CELL_CLASS = "rounded-md outline-offset-2 active:bg-foreground/10";

// 그날 기록이 하나면 바로 고치기, 여럿이면 기록 화면에서 그날을 골라 보여 준다.
function useOpenDay() {
  const router = useRouter();
  return async (date: string) => {
    const ids = await db.sessions.where("date").equals(date).primaryKeys();
    router.push(ids.length === 1 ? `/record/?id=${ids[0]}` : `/records/#month=${date.slice(0, 7)}&date=${date}`);
  };
}

// 띠 그림 위에 요일별 누름 칸을 겹친다(그림 칸 + 아래 요일 글자까지 — 칸이 좁아 손가락이 빗나가지 않게). 앞으로 올 요일은 누를 수 없다.
function DayTargets({ week, trainedDays, todayIndex }: { week: string; trainedDays: Set<number>; todayIndex: number }) {
  const openDay = useOpenDay();
  return (
    <div role="group" aria-label="이번 주 요일별 기록" className="absolute inset-y-0 left-0 grid grid-cols-7" style={{ width: `${(BODY_W / VIEW_W) * 100}%` }}>
      {DAY_LABELS.map((_, i) => {
        const date = shiftDays(week, i);
        // 앞으로 올 요일은 기록할 수 없다 — 눌러도 아무 반응이 없으면 고장으로 보여 이유를 알려 준다.
        if (i > todayIndex) return <span key={i} aria-hidden onClick={() => showToast("아직 오지 않은 날이에요. 그날이 되면 눌러 기록할 수 있어요.")} />;
        if (trainedDays.has(i)) {
          return <button key={i} type="button" aria-label={`${koreanDate(date)} 수련함, 기록 보기`} className={DAY_CELL_CLASS} onClick={() => openDay(date)} />;
        }
        return <Link key={i} href={`/record/?date=${date}`} aria-label={`${koreanDate(date)} 기록하기`} className={DAY_CELL_CLASS} />;
      })}
    </div>
  );
}

// week: 이번 주 월요일 날짜, trainedDays: 이번 주 수련한 요일 번호(월=0 … 일=6), todayIndex: 오늘 요일 번호
export function BeltWeek({ belt, stripes, week, trainedDays, todayIndex }: { belt: Belt; stripes: number; week: string; trainedDays: Set<number>; todayIndex: number }) {
  const color = BELT_COLORS[belt];
  const shadeId = useId();
  return (
    <div className="relative mt-4">
      <svg viewBox={`0 0 ${VIEW_W} ${TOP * 2 + BELT_H}`} className="block w-full" aria-hidden>
        <defs>
          {/* 천의 둥근 입체감: 위는 밝게, 아래는 어둡게 */}
          <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        {DAY_LABELS.map((_, i) => <Segment key={i} index={i} trained={trainedDays.has(i)} isToday={i === todayIndex} canAdd={!trainedDays.has(i) && i <= todayIndex} color={color} />)}
        <RankBar stripes={stripes} color={color} />
        {/* 띠 박음질 줄 */}
        <g stroke="rgba(127,127,127,0.3)" strokeWidth={1} strokeDasharray="3 2">
          {STITCH_YS.map((y) => <line key={y} x1={2} y1={y} x2={BODY_W - 2} y2={y} />)}
        </g>
        <rect x={0} y={TOP} width={VIEW_W} height={BELT_H} fill={`url(#${shadeId})`} pointerEvents="none" />
        <rect x={0.5} y={TOP + 0.5} width={VIEW_W - 1} height={BELT_H - 1} rx={1} fill="none" stroke="rgba(127,127,127,0.35)" />
      </svg>
      <div aria-hidden className="grid grid-cols-7 text-center text-xs" style={{ width: `${(BODY_W / VIEW_W) * 100}%` }}>
        {DAY_LABELS.map((d, i) => (
          <span key={d} className={i === todayIndex ? "font-bold text-foreground" : trainedDays.has(i) ? "font-semibold text-foreground" : "text-muted-foreground"}>
            {i === todayIndex ? "오늘" : d}
          </span>
        ))}
      </div>
      <DayTargets week={week} trainedDays={trainedDays} todayIndex={todayIndex} />
    </div>
  );
}
