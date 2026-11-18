"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { REVIEW_AFTER_DAYS, techniquesToReview } from "@/lib/insights";
import { techniqueHref } from "@/lib/techniqueIndex";

const REVIEW_LIMIT = 3;

// 기술 이름 → 마지막으로 수련 기록에 체크한 날.
async function loadLastPracticed() {
  const [sessions, techniques] = await Promise.all([db.sessions.toArray(), db.techniques.toArray()]);
  const names = new Map(techniques.map((t) => [t.id, t.nameKo]));
  const last = new Map<string, string>();
  for (const s of sessions) {
    for (const id of s.techniqueIds) {
      const name = names.get(id);
      if (name && (last.get(name) ?? "") < s.date) last.set(name, s.date);
    }
  }
  return last;
}

// 즐겨찾기한 기술 중 2주 넘게 안 한 것을 홈에서 다시 떠올리게 한다 (없으면 카드를 숨긴다).
export function ReviewCard({ favorites, today }: { favorites: string[]; today: string }) {
  const last = useLiveQuery(loadLastPracticed);
  if (!last || favorites.length === 0) return null;
  const items = techniquesToReview(favorites, last, today, REVIEW_LIMIT);
  if (items.length === 0) return null;
  return (
    <section className="mb-4 rounded-xl border p-4">
      <h2 className="mb-1 font-semibold">다시 연습해 볼 기술</h2>
      <p className="mb-1 text-sm text-muted-foreground">즐겨찾기 중 {REVIEW_AFTER_DAYS}일 넘게 기록에 없는 기술이에요.</p>
      <ul className="divide-y">
        {items.map((t) => (
          <li key={t.name}>
            <Link href={techniqueHref(t.name)} className="flex min-h-12 items-center justify-between gap-3 py-2">
              <span className="font-medium">★ {t.name}</span>
              <span className="shrink-0 text-sm text-muted-foreground">{t.daysAgo === null ? "아직 안 해 봄" : `${t.daysAgo}일 전`}&nbsp;›</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
