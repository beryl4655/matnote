"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { groupTechniques } from "@/lib/techniques";
import { Input } from "@/components/ui/input";

// 기록할 때 쓰는 기술 목록(사용자가 추가한 기술 포함)을 그대로 보여 준다.
export function TechniqueGuide() {
  const [query, setQuery] = useState("");
  const techniques = useLiveQuery(() => db.techniques.toArray());
  const groups = groupTechniques(techniques ?? [], query);

  return (
    <div className="space-y-4">
      <Input type="search" placeholder="기술 이름 검색 (한글·영어)" value={query} onChange={(e) => setQuery(e.target.value)} />
      {groups.map(({ position, items }) => (
        <section key={position}>
          <h2 className="mb-1 text-sm font-semibold text-muted-foreground">{position}</h2>
          <ul className="divide-y rounded-lg border">
            {items.map((t) => (
              <li key={t.id ?? t.nameKo} className="flex items-baseline justify-between gap-2 px-3 py-2">
                <span>{t.nameKo}</span>
                {t.nameEn && <span className="text-right text-xs text-muted-foreground">{t.nameEn}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {techniques && groups.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">찾는 기술이 없습니다.</p>}
    </div>
  );
}
