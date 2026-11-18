import Link from "next/link";
import { START_POSITIONS, type StartPosition } from "@/lib/techniqueGuide";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";

export const positionHref = (key: StartPosition) => `/learn/position/?key=${key}`;

// 배우기 > 자세별: "지금 이 자세에 있을 때 뭘 할 수 있지?"에서 출발하는 목록.
export function PositionGuide() {
  const keys = Object.keys(START_POSITIONS) as StartPosition[];
  return (
    <ul className="divide-y rounded-lg border">
      {keys.map((key) => {
        const count = TECHNIQUE_INDEX.filter((t) => t.startPosition === key).length;
        return (
          <li key={key}>
            <Link href={positionHref(key)} className="flex min-h-14 items-center justify-between gap-2 px-3 active:bg-muted">
              <span>{START_POSITIONS[key].label}</span>
              <span className="shrink-0 text-sm text-muted-foreground">기술 {count}개&nbsp;›</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
