"use client";

import Link from "next/link";
import { BASIC_GROUPS, type BasicGroup } from "@/lib/basics";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { PageShell } from "@/components/PageShell";
import { MarkBadges, useTechniqueMarks } from "@/components/learn/TechniqueMarks";
import { StretchSection } from "@/components/learn/StretchSection";

type Marks = ReturnType<typeof useTechniqueMarks>;

function GroupSection({ group, marks }: { group: BasicGroup; marks: Marks }) {
  const items = group.names.flatMap((n) => TECHNIQUE_INDEX.find((t) => t.nameKo === n) ?? []);
  return (
    <section className="mt-6">
      <h2 className="font-bold">{group.title}</h2>
      <p className="mb-2 text-sm text-muted-foreground">{group.description}</p>
      <ul className="divide-y rounded-lg border">
        {items.map((t) => (
          <li key={t.nameKo}>
            <Link href={techniqueHref(t.nameKo)} className="flex min-h-13 items-center justify-between gap-2 px-3 py-2 active:bg-muted">
              <span className="min-w-0">
                <span className="block">{t.nameKo}</span>
                <span className="block text-xs text-muted-foreground">{t.nameEn}<MarkBadges practiced={marks.practicedNames.has(t.nameKo)} noted={marks.notedNames.has(t.nameKo)} /></span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">{t.type}&nbsp;›</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// 처음 시작한 흰띠를 위한 묶음: 몸풀기 → 스트레칭 → 빠져나오기 → 가드 → 위에서 → 서서.
export default function BasicsPage() {
  const marks = useTechniqueMarks();
  const [warmup, ...rest] = BASIC_GROUPS;
  return (
    <PageShell title="흰띠 첫걸음">
      <p className="text-muted-foreground">처음 몇 달 동안 자주 배우는 것만 골랐어요. 순서대로 보지 않아도 돼요. 배운 기술은 기록에 체크하면 ✓ 표시가 붙어요.</p>
      <Link href="/learn/terms/" className="-ml-1 mt-1 flex min-h-11 items-center px-1 text-sm font-medium underline-offset-2 hover:underline">가드? 패스? 처음 듣는 말은 용어 풀이에서&nbsp;›</Link>
      <GroupSection group={warmup} marks={marks} />
      <StretchSection />
      {rest.map((g) => <GroupSection key={g.title} group={g} marks={marks} />)}
      <Link href="/learn/" className="-ml-1 mt-6 flex min-h-11 items-center px-1 text-sm font-medium underline-offset-2 hover:underline">
        흰띠 기술 전체는 기술 사전에서 &ldquo;흰띠&rdquo;를 눌러 보세요&nbsp;›
      </Link>
      <div className="pb-6" />
    </PageShell>
  );
}
