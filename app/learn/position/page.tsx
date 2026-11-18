"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LEVELS, START_POSITIONS, TECHNIQUE_TYPES, type StartPosition } from "@/lib/techniqueGuide";
import { TECHNIQUE_INDEX, type TechniqueIndexEntry, techniqueHref } from "@/lib/techniqueIndex";
import { PageShell } from "@/components/PageShell";
import { PositionCard } from "@/components/learn/PositionCard";
import { MarkBadges, useTechniqueMarks } from "@/components/learn/TechniqueMarks";

// 같은 종류(서브미션·스윕…) 안에서는 흰띠 기술부터 보여 준다.
const byLevel = (a: TechniqueIndexEntry, b: TechniqueIndexEntry) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level);
// 이스케이프는 자세 카드와 반대 입장(상대가 이 자세를 잡은 상황)이라 제목에서 분명히 한다.
const typeTitle = (type: string) => (type === "이스케이프" ? "이스케이프 (상대가 이 자세를 잡았을 때)" : type);

type Marks = ReturnType<typeof useTechniqueMarks>;

function TypeSection({ type, items, marks }: { type: string; items: TechniqueIndexEntry[]; marks: Marks }) {
  const { practicedNames, notedNames } = marks;
  return (
    <section className="mt-5">
      <h2 className="mb-1 text-sm font-semibold text-muted-foreground">{typeTitle(type)} · {items.length}</h2>
      <ul className="divide-y rounded-lg border">
        {items.map((t) => (
          <li key={t.nameKo}>
            <Link href={techniqueHref(t.nameKo)} className="flex min-h-13 items-center justify-between gap-2 px-3 py-2 active:bg-muted">
              <span className="min-w-0">
                <span className="block">{t.nameKo}</span>
                <span className="block text-xs text-muted-foreground">{t.nameEn}<MarkBadges practiced={practicedNames.has(t.nameKo)} noted={notedNames.has(t.nameKo)} /></span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">{t.level}&nbsp;›</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PositionContent() {
  const key = useSearchParams().get("key") as StartPosition | null;
  const marks = useTechniqueMarks();
  if (!key || !(key in START_POSITIONS)) {
    return (
      <PageShell title="자세">
        <p className="text-muted-foreground">찾는 자세가 없어요.</p>
        <Link href="/learn/?tab=positions" className="-ml-1 mt-2 flex min-h-11 items-center px-1 font-medium underline-offset-2 hover:underline">자세 목록으로 돌아가기&nbsp;›</Link>
      </PageShell>
    );
  }
  const techniques = TECHNIQUE_INDEX.filter((t) => t.startPosition === key).sort(byLevel);
  return (
    <PageShell title={START_POSITIONS[key].label}>
      <PositionCard position={key} />
      {TECHNIQUE_TYPES.map((type) => {
        const items = techniques.filter((t) => t.type === type);
        return items.length > 0 && <TypeSection key={type} type={type} items={items} marks={marks} />;
      })}
      <div className="pb-6" />
    </PageShell>
  );
}

export default function PositionPage() {
  return <Suspense><PositionContent /></Suspense>;
}
