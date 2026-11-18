"use client";

import { Suspense } from "react";
import Link from "next/link";
import { LEARN_SOURCE_NOTE } from "@/lib/learn";
import { PageShell } from "@/components/PageShell";
import { BeltGuide } from "@/components/learn/BeltGuide";
import { PositionGuide } from "@/components/learn/PositionGuide";
import { RulesGuide } from "@/components/learn/RulesGuide";
import { TechniqueGuide } from "@/components/learn/TechniqueGuide";
import { SegmentTabs, useActiveTab } from "@/components/SegmentTabs";

const SECTIONS = [
  { key: "techniques", label: "기술 사전", Body: TechniqueGuide, sourced: false },
  { key: "positions", label: "자세별", Body: PositionGuide, sourced: false },
  { key: "belts", label: "띠·승급", Body: BeltGuide, sourced: true },
  { key: "rules", label: "경기 규칙", Body: RulesGuide, sourced: true },
] as const;

// 탭을 주소(?tab=)에 담아, 기술·자세 화면에서 뒤로 오면 보던 탭이 그대로 열리게 한다.
function LearnContent() {
  const activeKey = useActiveTab(SECTIONS);
  const active = SECTIONS.find((s) => s.key === activeKey)!;

  return (
    <PageShell title="배우기">
      <SegmentTabs tabs={SECTIONS} active={active.key} basePath="/learn/" />
      {active.key === "techniques" && (
        <Link href="/learn/basics/" className="mb-4 flex min-h-14 items-center justify-between gap-2 rounded-xl border px-4 py-2 active:bg-muted">
          <span className="min-w-0">
            <span className="block font-semibold"><span aria-hidden>🥋 </span>흰띠 첫걸음</span>
            <span className="block text-sm text-muted-foreground">처음 시작했다면: 몸풀기·스트레칭·기본기</span>
          </span>
          <span aria-hidden className="shrink-0 text-muted-foreground">›</span>
        </Link>
      )}
      <active.Body />
      {active.sourced && <p className="mt-6 pb-4 text-xs text-muted-foreground">{LEARN_SOURCE_NOTE}</p>}
    </PageShell>
  );
}

export default function LearnPage() {
  return <Suspense><LearnContent /></Suspense>;
}
