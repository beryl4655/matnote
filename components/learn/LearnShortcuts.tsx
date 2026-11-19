import Link from "next/link";

const CARD = "flex min-h-20 flex-col justify-center rounded-xl border px-4 py-2 active:bg-muted";

// 배우기 맨 위 바로가기 두 개. 흰띠면 "흰띠 첫걸음"을, 그 위 띠면 "내가 배운 기술"을 앞에 둔다 (초보 안내는 줄이되 없애지는 않는다).
// 기술 사전이 띠를 읽은 뒤 목록과 함께 그린다 — 따로 읽으면 카드가 먼저 나타났다가 목록이 늦게 붙어 화면이 번쩍인다.
export function LearnShortcuts({ beginner }: { beginner: boolean }) {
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
  return <div className="grid grid-cols-2 gap-2">{beginner ? [basics, mine] : [mine, basics]}</div>;
}
