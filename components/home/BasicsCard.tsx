"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { BASIC_GROUPS } from "@/lib/basics";
import { techniqueHref } from "@/lib/techniqueIndex";

const BASIC_NAMES = BASIC_GROUPS.flatMap((g) => g.names);

async function loadNext() {
  const [sessions, techniques] = await Promise.all([db.sessions.toArray(), db.techniques.toArray()]);
  const practicedIds = new Set(sessions.flatMap((s) => s.techniqueIds));
  const practiced = new Set(techniques.filter((t) => practicedIds.has(t.id!)).map((t) => t.nameKo));
  return { next: BASIC_NAMES.find((n) => !practiced.has(n)), done: BASIC_NAMES.filter((n) => practiced.has(n)).length };
}

// 흰띠 홈: 흰띠 첫걸음에서 아직 안 해 본 기본기 하나를 권한다. 다 해 보면 보이지 않는다.
export function BasicsCard() {
  const data = useLiveQuery(loadNext);
  if (!data?.next) return null;
  return (
    <section className="mt-3 rounded-xl border p-3">
      <p className="text-sm text-muted-foreground">다음 기본기 하나 · 흰띠 첫걸음 {data.done}/{BASIC_NAMES.length}</p>
      <Link href={techniqueHref(data.next)} className="-mx-1 flex min-h-11 items-center px-1 text-lg font-semibold active:opacity-70">{data.next}&nbsp;›</Link>
      <Link href="/learn/basics/" className="-ml-1 flex min-h-11 items-center px-1 text-sm text-muted-foreground underline-offset-2 hover:underline">흰띠 첫걸음 전체 보기&nbsp;›</Link>
    </section>
  );
}
