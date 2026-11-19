"use client";

import Link from "next/link";
import { SESSION_TYPE_LABELS } from "@/lib/constants";
import { type TrainingSession, db } from "@/lib/db";

const RECENT_LIMIT = 3;

export async function loadStats(nameKo: string) {
  const technique = await db.techniques.where("nameKo").equals(nameKo).first();
  if (technique?.id === undefined) return null;
  const sessions = await db.sessions.where("techniqueIds").equals(technique.id).toArray();
  const events = await db.sparringEvents.where("techniqueId").equals(technique.id).toArray();
  const won = events.filter((e) => e.result === "tapped").length;
  const recent = [...sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, RECENT_LIMIT);
  return { practiced: sessions.length, lastDate: recent[0]?.date, won, lost: events.length - won, recent };
}

const formatDay = (iso: string) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`;

// 최근 이 기술을 연습한 날: 그날 메모를 다시 보고, 누르면 그 기록을 연다.
function RecentPractice({ sessions }: { sessions: TrainingSession[] }) {
  if (sessions.length === 0) return null;
  return (
    <ul className="mt-2 divide-y divide-background border-t border-background">
      {sessions.map((s) => (
        <li key={s.id}>
          <Link href={`/record/?id=${s.id}`} className="flex min-h-11 items-center gap-2 py-1.5 text-sm active:opacity-70">
            <span className="shrink-0 font-medium">{formatDay(s.date)}</span>
            <span className="shrink-0 text-muted-foreground">{SESSION_TYPE_LABELS[s.type]}</span>
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{s.note ?? ""}</span>
            <span className="shrink-0 text-muted-foreground">›</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export type TechniqueStats = Awaited<ReturnType<typeof loadStats>>;

// 기술 화면의 "내 기록": 이 기기에 저장된 수련·스파링 기록에서만 계산한다.
// 기술 화면이 메모와 함께 한 번에 읽어 넘긴다 (따로 읽으면 늦게 끼어들어 아래 단계가 밀린다).
export function MyTechniqueStats({ stats }: { stats: TechniqueStats }) {
  if (!stats || (stats.practiced === 0 && stats.won + stats.lost === 0)) return null;
  const items = [
    { label: "연습", value: `${stats.practiced}회` },
    { label: "마지막 연습", value: stats.lastDate ? formatDay(stats.lastDate) : "-" },
    { label: "스파링 성공", value: `${stats.won}회` },
    { label: "스파링 당함", value: `${stats.lost}회` },
  ];
  return (
    <section aria-label="내 기록" className="mt-3 rounded-lg bg-muted px-3 py-2.5">
      <h2 className="mb-1.5 text-sm font-semibold">내 기록</h2>
      <dl className="grid grid-cols-4 gap-1 text-center">
        {items.map((i) => (
          <div key={i.label}>
            <dt className="text-[11px] text-muted-foreground">{i.label}</dt>
            <dd className="text-sm font-semibold">{i.value}</dd>
          </div>
        ))}
      </dl>
      <RecentPractice sessions={stats.recent} />
    </section>
  );
}
