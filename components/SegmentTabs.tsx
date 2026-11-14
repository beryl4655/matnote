"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

export interface SegmentTab { key: string; label: string }

// 화면 위쪽 탭. 고른 탭은 주소(?tab=)에 담아, 다른 화면에 갔다 뒤로 와도 보던 탭이 열린다.
export function useActiveTab(tabs: readonly SegmentTab[]) {
  const tab = useSearchParams().get("tab");
  return (tabs.find((t) => t.key === tab) ?? tabs[0]).key;
}

export function SegmentTabs({ tabs, active, basePath }: { tabs: readonly SegmentTab[]; active: string; basePath: string }) {
  const router = useRouter();
  return (
    <div role="tablist" className="mb-4 grid rounded-lg border p-1" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
      {tabs.map((t) => (
        <button key={t.key} type="button" role="tab" aria-selected={active === t.key}
          onClick={() => router.replace(`${basePath}?tab=${t.key}`, { scroll: false })}
          className={cn("min-h-11 rounded-md text-sm", active === t.key ? "bg-foreground text-background" : "text-muted-foreground")}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
