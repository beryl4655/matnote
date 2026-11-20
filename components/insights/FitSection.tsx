"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { FIT_MIN_SESSIONS, type FitRow, techniqueFit } from "@/lib/fit";
import { techniqueHref } from "@/lib/techniqueIndex";

async function loadFit() {
  const [sessions, events, techniques] = await Promise.all([db.sessions.toArray(), db.sparringEvents.toArray(), db.techniques.toArray()]);
  const names = new Map(techniques.map((t) => [t.id!, t.nameKo]));
  return { ...techniqueFit(sessions, events, new Set(names.keys())), names };
}

// 근거를 짧게: "잘 됨 3/4회 · 만족도 4.3 · 스파링 성공 2"
function reason(r: FitRow, kind: "good" | "hard") {
  const parts = [kind === "good" ? `잘 됨 ${r.good}/${r.sessions}회` : `어려웠음 ${r.hard}/${r.sessions}회`];
  if (r.avgSatisfaction !== undefined) parts.push(`만족도 ${r.avgSatisfaction.toFixed(1)}`);
  if (r.won + r.lost > 0) parts.push(`스파링 성공 ${r.won} · 당함 ${r.lost}`);
  return parts.join(" · ");
}

function FitList({ title, hint, rows, kind, names }: { title: string; hint: string; rows: FitRow[]; kind: "good" | "hard"; names: Map<number, string> }) {
  if (rows.length === 0) return null;
  return (
    <div className="space-y-2">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <ul className="space-y-1">
        {rows.map((r) => {
          const name = names.get(r.techniqueId) ?? "삭제된 기술";
          return (
            <li key={r.techniqueId}>
              <Link href={techniqueHref(name)} className="flex min-h-13 flex-col justify-center rounded-lg bg-muted px-3 py-2 active:opacity-70">
                <span className="font-medium">{name}&nbsp;›</span>
                <span className="text-xs text-muted-foreground">{reason(r, kind)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// 인사이트 > 기술: 기록에 남긴 잘 됨/어려웠음·만족도·스파링 결과로 나와 맞는 기술과 다시 볼 기술을 보여 준다.
export function FitSection() {
  const fit = useLiveQuery(loadFit);
  if (!fit) return null;
  return (
    <section className="mt-6 space-y-4">
      <h2 className="font-bold">나와 잘 맞는 기술</h2>
      {fit.good.length === 0 && fit.hard.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {fit.anyMarked
            ? "아직 잘 됨과 어려웠음이 비슷해서 고르지 못했어요. 기록이 더 쌓이면 나와요."
            : fit.hasEnough
            ? "기록할 때 기술마다 \"잘 됨 / 어려웠음\"을 눌러 두면 여기에 나와요."
            : `같은 기술을 ${FIT_MIN_SESSIONS}번 이상 기록하면, 잘 맞는 기술과 다시 볼 기술을 알려 드려요.`}
        </p>
      ) : (
        <>
          <FitList title="잘 맞는 기술" hint="잘 됐다고 남긴 비율이 높은 기술이에요." rows={fit.good} kind="good" names={fit.names} />
          <FitList title="다시 볼 기술" hint="어려웠다고 남긴 기술이에요. 눌러서 단계와 실수를 다시 보세요." rows={fit.hard} kind="hard" names={fit.names} />
        </>
      )}
    </section>
  );
}
