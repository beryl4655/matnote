import Link from "next/link";
import { techniqueHref } from "@/lib/techniqueIndex";
import { cn } from "@/lib/utils";

// 기술 한 줄. 왼쪽 원은 표시만 한다 — 수련 기록에 체크한 기술이면 자동으로 채워진다. 줄을 누르면 기술 화면으로.
export function TechniqueRow({ nameKo, practiced, noted, trailing }: { nameKo: string; practiced: boolean; noted: boolean; trailing: string }) {
  return (
    <li>
      <Link href={techniqueHref(nameKo)} className="flex min-h-12 items-center gap-3 px-4 py-1.5 active:bg-muted">
        <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] text-xs font-bold", practiced ? "border-emerald-600 bg-emerald-600 text-white" : "border-muted-foreground/30")}>{practiced && "✓"}</span>
        <span className="min-w-0 flex-1 truncate text-[15px]">
          {nameKo}
          {practiced && <span className="sr-only"> (연습함)</span>}
          {noted && <span className="ml-1.5 text-xs text-sky-700 dark:text-sky-400">📝<span className="sr-only">메모 있음</span></span>}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">{trailing}</span>
      </Link>
    </li>
  );
}
