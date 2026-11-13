"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";

async function loadStats(nameKo: string) {
  const technique = await db.techniques.where("nameKo").equals(nameKo).first();
  if (technique?.id === undefined) return null;
  const sessions = await db.sessions.where("techniqueIds").equals(technique.id).toArray();
  const events = await db.sparringEvents.where("techniqueId").equals(technique.id).toArray();
  const won = events.filter((e) => e.result === "tapped").length;
  const lastDate = sessions.map((s) => s.date).sort().at(-1);
  return { practiced: sessions.length, lastDate, won, lost: events.length - won };
}

const formatDay = (iso: string) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`;

// 기술 화면의 "내 기록": 이 기기에 저장된 수련·스파링 기록에서만 계산한다.
export function MyTechniqueStats({ nameKo }: { nameKo: string }) {
  const stats = useLiveQuery(() => loadStats(nameKo), [nameKo]);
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
    </section>
  );
}
