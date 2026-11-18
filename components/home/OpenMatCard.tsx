import Link from "next/link";
import type { MyDojo } from "@/lib/db";
import { upcomingOpenMats } from "@/lib/openMats";

const MAX_ROWS = 3;

// 내 도장에 적어 둔 오픈매트 중 오늘부터 7일 안의 것. 적어 둔 게 없으면 아무것도 보이지 않는다.
export function OpenMatCard({ dojos, today }: { dojos: MyDojo[]; today: string }) {
  const list = upcomingOpenMats(dojos, today).slice(0, MAX_ROWS);
  if (list.length === 0) return null;
  return (
    <section className="mt-3 rounded-xl border p-3">
      <h2 className="mb-1 text-sm font-semibold">이번 주 오픈매트</h2>
      <ul className="space-y-0.5 text-sm">
        {list.map((o) => (
          <li key={`${o.date}-${o.name}`} className="flex gap-2">
            <span className="w-16 shrink-0 font-medium">{o.when}</span>
            <span className="w-12 shrink-0 text-muted-foreground">{o.time ?? "-"}</span>
            <span className="min-w-0 truncate">{o.name}</span>
          </li>
        ))}
      </ul>
      <Link href="/dojos/" className="-ml-1 mt-1 flex min-h-11 items-center px-1 text-sm text-muted-foreground underline-offset-2 hover:underline">내 도장 보기&nbsp;›</Link>
    </section>
  );
}
