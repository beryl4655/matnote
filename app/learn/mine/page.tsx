"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import { STALE_DAYS, type LearnedItem, learnedTechniques } from "@/lib/learned";
import { techniqueHref } from "@/lib/techniqueIndex";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";

async function loadLearned() {
  const [sessions, techniques] = await Promise.all([db.sessions.toArray(), db.techniques.toArray()]);
  return learnedTechniques(sessions, techniques, localIsoDate());
}

const formatDay = (iso: string) => {
  const day = `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`;
  return iso.slice(0, 4) === localIsoDate().slice(0, 4) ? day : `${iso.slice(0, 4)}년 ${day}`;
};

function Row({ item }: { item: LearnedItem }) {
  const marks = [item.good > 0 && `잘 됨 ${item.good}`, item.hard > 0 && `어려웠음 ${item.hard}`].filter(Boolean).join(" · ");
  return (
    <li>
      <Link href={techniqueHref(item.name)} className="flex min-h-13 items-center gap-3 px-3 py-2 active:bg-muted">
        <span aria-hidden className="text-emerald-700 dark:text-emerald-400">✓</span>
        <span className="min-w-0 flex-1">
          <span className="block">{item.name}</span>
          <span className="block text-xs text-muted-foreground">{item.count}번 · 마지막 {formatDay(item.lastDate)}{marks && ` · ${marks}`}</span>
        </span>
        {item.stale && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200">다시 볼 때</span>}
      </Link>
    </li>
  );
}

// 배우기 > 내가 배운 기술: 기록에 체크한 기술만 자세별 체크리스트로. 오래 안 한 기술은 "다시 볼 때".
export default function LearnedPage() {
  const data = useLiveQuery(loadLearned);
  if (!data) return <PageShell title="내가 배운 기술"><p className="loading-delayed text-muted-foreground">불러오는 중…</p></PageShell>;
  if (data.total === 0) {
    return (
      <PageShell title="내가 배운 기술">
        <p className="text-muted-foreground">아직 체크한 기술이 없어요. 수련을 기록할 때 배운 기술을 누르면 여기에 쌓여요.</p>
        <Button asChild size="lg" className="mt-4 w-full"><Link href="/record/">+ 기록하기</Link></Button>
      </PageShell>
    );
  }
  return (
    <PageShell title="내가 배운 기술">
      <p className="text-muted-foreground">
        지금까지 <b className="text-foreground">{data.total}개</b> 기술을 배웠어요.
        {data.stale > 0 && <> {STALE_DAYS}일 넘게 안 한 기술 <b className="text-foreground">{data.stale}개</b>는 다시 볼 때예요.</>}
      </p>
      {data.groups.map((g) => (
        <section key={g.position} className="mt-6">
          <h2 className="mb-1 text-sm font-semibold text-muted-foreground">{g.position} · {g.items.length}</h2>
          <ul className="divide-y rounded-lg border">
            {g.items.map((item) => <Row key={item.id} item={item} />)}
          </ul>
        </section>
      ))}
      <div className="pb-6" />
    </PageShell>
  );
}
