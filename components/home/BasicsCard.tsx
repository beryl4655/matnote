import Link from "next/link";
import { db } from "@/lib/db";
import { BASIC_GROUPS } from "@/lib/basics";
import { techniqueHref } from "@/lib/techniqueIndex";

const BASIC_NAMES = BASIC_GROUPS.flatMap((g) => g.names);

export interface NextBasic { next?: string; done: number; total: number }

// 흰띠 첫걸음에서 아직 안 해 본 기본기 하나. 홈이 다른 카드와 함께 한 번에 읽는다 (따로 읽으면 늦게 끼어들어 화면이 튄다).
export async function loadNextBasic(): Promise<NextBasic> {
  const [sessions, techniques] = await Promise.all([db.sessions.toArray(), db.techniques.toArray()]);
  const practicedIds = new Set(sessions.flatMap((s) => s.techniqueIds));
  const practiced = new Set(techniques.filter((t) => practicedIds.has(t.id!)).map((t) => t.nameKo));
  return { next: BASIC_NAMES.find((n) => !practiced.has(n)), done: BASIC_NAMES.filter((n) => practiced.has(n)).length, total: BASIC_NAMES.length };
}

// 흰띠 홈: 다음 기본기 하나를 권한다. 다 해 보면 보이지 않는다.
export function BasicsCard({ data }: { data: NextBasic }) {
  if (!data.next) return null;
  return (
    <section className="mt-3 rounded-xl border p-3">
      <p className="text-sm text-muted-foreground">다음 기본기 하나 · 흰띠 첫걸음 {data.done}/{data.total}</p>
      <Link href={techniqueHref(data.next)} className="-mx-1 flex min-h-11 items-center px-1 text-lg font-semibold active:opacity-70">{data.next}&nbsp;›</Link>
      <Link href="/learn/basics/" className="-ml-1 flex min-h-11 items-center px-1 text-sm text-muted-foreground underline-offset-2 hover:underline">흰띠 첫걸음 전체 보기&nbsp;›</Link>
    </section>
  );
}
