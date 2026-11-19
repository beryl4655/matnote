"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { loadSettings } from "@/lib/settings";

const CARD = "flex min-h-20 flex-col justify-center rounded-xl border px-4 py-2 active:bg-muted";

// 배우기 맨 위 바로가기 두 개. 흰띠면 "흰띠 첫걸음"을, 그 위 띠면 "내가 배운 기술"을 앞에 둔다 (초보 안내는 줄이되 없애지는 않는다).
export function LearnShortcuts() {
  const settings = useLiveQuery(loadSettings);
  if (settings === undefined) return <div className="mb-4 min-h-20" />;
  const beginner = (settings?.belt ?? "white") === "white";
  const basics = (
    <Link key="basics" href="/learn/basics/" className={CARD}>
      <span className="font-semibold"><span aria-hidden>🥋 </span>흰띠 첫걸음</span>
      <span className="text-sm text-muted-foreground">몸풀기·스트레칭·기본기</span>
    </Link>
  );
  const mine = (
    <Link key="mine" href="/learn/mine/" className={CARD}>
      <span className="font-semibold"><span aria-hidden>✓ </span>내가 배운 기술</span>
      <span className="text-sm text-muted-foreground">체크리스트·다시 볼 기술</span>
    </Link>
  );
  return <div className="mb-4 grid grid-cols-2 gap-2">{beginner ? [basics, mine] : [mine, basics]}</div>;
}
