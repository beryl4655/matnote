import { useId } from "react";
import type { Belt } from "@/lib/db";
import { MAX_STRIPES } from "@/lib/constants";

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

// 실제 띠 색. 검은띠는 랭크바가 빨간색이다.
const BELT_COLORS: Record<Belt, { fill: string; check: string; bar: string }> = {
  white: { fill: "#ffffff", check: "#171717", bar: "#111111" },
  blue: { fill: "#1d4ed8", check: "#ffffff", bar: "#111111" },
  purple: { fill: "#7e22ce", check: "#ffffff", bar: "#111111" },
  brown: { fill: "#7c4a1e", check: "#ffffff", bar: "#111111" },
  black: { fill: "#0a0a0a", check: "#ffffff", bar: "#dc2626" },
};

function Segment({ index, trained, isToday, color }: { index: number; trained: boolean; isToday: boolean; color: (typeof BELT_COLORS)[Belt] }) {
  const x = index * SEG_W;
  const cx = x + SEG_W / 2;
  const cy = TOP + BELT_H / 2;
  return (
    <g>
      {/* 안 간 날은 빈 천: 밝은 화면에선 연회색, 어두운 화면에선 검은띠와도 구분되게 중간 회색 */}
      <rect x={x} y={TOP} width={SEG_W} height={BELT_H} fill={trained ? color.fill : undefined} className={trained ? undefined : "fill-neutral-200 dark:fill-neutral-600"} />
      {trained && <path d={`M${cx - 7} ${cy} l5 5 l9 -10`} fill="none" stroke={color.check} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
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

// trainedDays: 이번 주 수련한 요일 번호(월=0 … 일=6), todayIndex: 오늘 요일 번호
export function BeltWeek({ belt, stripes, trainedDays, todayIndex }: { belt: Belt; stripes: number; trainedDays: Set<number>; todayIndex: number }) {
  const color = BELT_COLORS[belt];
  const shadeId = useId();
  const label = trainedDays.size ? `이번 주 수련한 요일: ${DAY_LABELS.filter((_, i) => trainedDays.has(i)).join(", ")}` : "이번 주 아직 수련한 요일이 없어요";
  return (
    <div className="mt-4">
      <svg viewBox={`0 0 ${VIEW_W} ${TOP * 2 + BELT_H}`} className="block w-full" role="img" aria-label={label}>
        <defs>
          {/* 천의 둥근 입체감: 위는 밝게, 아래는 어둡게 */}
          <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        {DAY_LABELS.map((_, i) => <Segment key={i} index={i} trained={trainedDays.has(i)} isToday={i === todayIndex} color={color} />)}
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
    </div>
  );
}
