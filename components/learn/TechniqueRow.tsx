import Link from "next/link";
import { techniqueHref } from "@/lib/techniqueIndex";
import { preloadGuide } from "@/lib/guideFile";

// 기술 한 줄. 연습한 기술(수련 기록에 체크한 기술)만 이름 옆에 작은 ✓ — 선택 버튼처럼 보이는 빈 동그라미는 두지 않는다.
// 손가락이 닿는 순간 교본 파일을 미리 받아, 기술 화면이 빈 화면 없이 바로 뜨게 한다.
export function TechniqueRow({ nameKo, practiced, noted, trailing }: { nameKo: string; practiced: boolean; noted: boolean; trailing: string }) {
  return (
    <li>
      <Link href={techniqueHref(nameKo)} onPointerDown={() => preloadGuide(nameKo)} className="flex min-h-12 items-center gap-3 px-4 py-1.5 active:bg-muted">
        <span className="min-w-0 flex-1 truncate text-[15px]">
          {nameKo}
          {practiced && <span className="ml-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">✓<span className="sr-only">연습함</span></span>}
          {noted && <span className="ml-1.5 text-xs text-sky-700 dark:text-sky-400">📝<span className="sr-only">메모 있음</span></span>}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">{trailing}</span>
      </Link>
    </li>
  );
}
