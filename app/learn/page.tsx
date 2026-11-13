"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LEARN_SOURCE_NOTE } from "@/lib/learn";
import { PageShell } from "@/components/PageShell";
import { BeltGuide } from "@/components/learn/BeltGuide";
import { PositionGuide } from "@/components/learn/PositionGuide";
import { RulesGuide } from "@/components/learn/RulesGuide";
import { TechniqueGuide } from "@/components/learn/TechniqueGuide";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { key: "techniques", label: "기술 사전", Body: TechniqueGuide, sourced: false },
  { key: "positions", label: "자세별", Body: PositionGuide, sourced: false },
  { key: "belts", label: "띠·승급", Body: BeltGuide, sourced: true },
  { key: "rules", label: "경기 규칙", Body: RulesGuide, sourced: true },
] as const;

// 탭을 주소(?tab=)에 담아, 기술·자세 화면에서 뒤로 오면 보던 탭이 그대로 열리게 한다.
function LearnContent() {
  const router = useRouter();
  const tab = useSearchParams().get("tab");
  const active = SECTIONS.find((s) => s.key === tab) ?? SECTIONS[0];

  return (
    <PageShell title="배우기">
      <div role="tablist" className="mb-4 grid grid-cols-4 rounded-lg border p-1">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={active.key === s.key}
            onClick={() => router.replace(`/learn/?tab=${s.key}`, { scroll: false })}
            className={cn("min-h-11 rounded-md text-sm", active.key === s.key ? "bg-foreground text-background" : "text-muted-foreground")}
          >
            {s.label}
          </button>
        ))}
      </div>
      <active.Body />
      {active.sourced && <p className="mt-6 pb-4 text-xs text-muted-foreground">{LEARN_SOURCE_NOTE}</p>}
    </PageShell>
  );
}

export default function LearnPage() {
  return <Suspense><LearnContent /></Suspense>;
}
