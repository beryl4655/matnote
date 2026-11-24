"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LEVELS, START_POSITIONS, TECHNIQUE_TYPES, type StartPosition } from "@/lib/techniqueGuide";
import { TECHNIQUE_INDEX, type TechniqueIndexEntry } from "@/lib/techniqueIndex";
import { PageShell } from "@/components/PageShell";
import { PositionDetails, PositionImage } from "@/components/learn/PositionCard";
import { TechniqueRow } from "@/components/learn/TechniqueRow";
import { useTechniqueMarks } from "@/components/learn/TechniqueMarks";

// 같은 종류(서브미션·스윕…) 안에서는 흰띠 기술부터 보여 준다.
const byLevel = (a: TechniqueIndexEntry, b: TechniqueIndexEntry) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level);

type Marks = ReturnType<typeof useTechniqueMarks>;

function TypeSection({ type, items, marks }: { type: string; items: TechniqueIndexEntry[]; marks: Marks }) {
  return (
    <section className="mt-4">
      <h2 className="mb-1 text-[13px] font-semibold text-muted-foreground">
        {type}
        {/* 이스케이프는 자세 그림과 반대 입장(상대가 이 자세를 잡은 상황)이라 분명히 적는다 */}
        {type === "이스케이프" && <span className="font-normal"> · 상대가 이 자세일 때</span>}
        <span className="ml-1 font-normal">{items.length}</span>
      </h2>
      <ul className="-mx-4">
        {items.map((t) => <TechniqueRow key={t.nameKo} nameKo={t.nameKo} practiced={marks.practicedNames.has(t.nameKo)} noted={marks.notedNames.has(t.nameKo)} trailing={t.level.replace(" 이상", "+")} />)}
      </ul>
    </section>
  );
}

// 그림을 먼저 크게, 나·상대·핵심 설명은 접어 둔다 (기술 목록이 빨리 보이게).
function PositionIntro({ position }: { position: StartPosition }) {
  return (
    <>
      <PositionImage position={position} className="rounded-2xl" />
      <details className="mt-2 text-sm">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 font-semibold [&::-webkit-details-marker]:hidden">
          자세 설명 <span className="font-normal text-muted-foreground">(파란 도복 = 나)</span> <span aria-hidden className="text-xs">▾</span>
        </summary>
        <PositionDetails position={position} />
      </details>
    </>
  );
}

function PositionContent() {
  const key = useSearchParams().get("key") as StartPosition | null;
  const marks = useTechniqueMarks();
  if (!key || !(key in START_POSITIONS)) {
    return (
      <PageShell title="자세">
        <p className="text-muted-foreground">찾는 자세가 없어요.</p>
        <Link href="/learn/" className="-ml-1 mt-2 flex min-h-11 items-center px-1 font-medium underline-offset-2 hover:underline">기술 사전으로 돌아가기&nbsp;›</Link>
      </PageShell>
    );
  }
  const techniques = TECHNIQUE_INDEX.filter((t) => t.startPosition === key).sort(byLevel);
  return (
    <PageShell title={START_POSITIONS[key].label}>
      <PositionIntro position={key} />
      {marks.ready && TECHNIQUE_TYPES.map((type) => {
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
