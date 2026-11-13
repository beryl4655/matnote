"use client";

import { useState } from "react";
import { LEARN_SOURCE_NOTE } from "@/lib/learn";
import { PageShell } from "@/components/PageShell";
import { BeltGuide } from "@/components/learn/BeltGuide";
import { RulesGuide } from "@/components/learn/RulesGuide";
import { TechniqueGuide } from "@/components/learn/TechniqueGuide";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { key: "techniques", label: "기술 사전", Body: TechniqueGuide },
  { key: "belts", label: "띠·승급", Body: BeltGuide },
  { key: "rules", label: "경기 규칙", Body: RulesGuide },
] as const;

type SectionKey = (typeof SECTIONS)[number]["key"];

export default function LearnPage() {
  const [active, setActive] = useState<SectionKey>("techniques");
  const { Body } = SECTIONS.find((s) => s.key === active) ?? SECTIONS[0];

  return (
    <PageShell title="배우기">
      <div role="tablist" className="mb-4 grid grid-cols-3 rounded-lg border p-1">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={active === s.key}
            onClick={() => setActive(s.key)}
            className={cn("rounded-md py-2 text-sm", active === s.key ? "bg-foreground text-background" : "text-muted-foreground")}
          >
            {s.label}
          </button>
        ))}
      </div>
      <Body />
      {active !== "techniques" && <p className="mt-6 pb-4 text-xs text-muted-foreground">{LEARN_SOURCE_NOTE}</p>}
    </PageShell>
  );
}
