import Link from "next/link";
import { hasGuide } from "@/lib/guideFile";
import { techniqueHref } from "@/lib/techniqueIndex";

// 복습할 기술 목록: 교본이 있는 기술은 눌러서 설명·내 메모(영상 링크 포함)로 간다. 직접 추가한 기술은 이름만.
export function ReviewChips({ names }: { names: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {names.map((name) =>
        hasGuide(name)
          ? <Link key={name} href={techniqueHref(name)} className="flex min-h-11 items-center rounded-full border bg-background px-3 text-sm active:bg-muted">{name}&nbsp;›</Link>
          : <span key={name} className="flex min-h-11 items-center rounded-full border px-3 text-sm text-muted-foreground">{name}</span>,
      )}
    </div>
  );
}
