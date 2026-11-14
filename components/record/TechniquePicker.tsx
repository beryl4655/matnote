"use client";

import { useState } from "react";
import type { Technique } from "@/lib/db";
import { addCustomTechnique } from "@/lib/record";
import { matchesTechnique } from "@/lib/techniques";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TechniquePickerProps {
  techniques: Technique[];
  quickIds: number[];
  selectedIds: number[];
  onToggle: (id: number) => void;
}

export function TechniquePicker({ techniques, quickIds, selectedIds, onToggle }: TechniquePickerProps) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim();

  const visible = trimmed
    ? techniques.filter((t) => matchesTechnique(t, trimmed)) // 초성 검색 포함 (ㅇㅂ → 암바)
    : techniques.filter((t) => quickIds.includes(t.id!) || selectedIds.includes(t.id!));
  const canAdd = trimmed !== "" && !techniques.some((t) => t.nameKo === trimmed);

  async function handleAdd() {
    const id = await addCustomTechnique(trimmed);
    if (!selectedIds.includes(id)) onToggle(id);
    setQuery("");
  }

  return (
    <div className="space-y-2">
      <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="기술 검색 또는 새 기술 이름" />
      <div className="flex flex-wrap gap-2">
        {visible.map((t) => (
          <Button key={t.id} type="button" size="sm" variant={selectedIds.includes(t.id!) ? "default" : "outline"}
            aria-pressed={selectedIds.includes(t.id!)} onClick={() => onToggle(t.id!)}>
            {t.nameKo}
          </Button>
        ))}
        {canAdd && (
          <Button type="button" size="sm" variant="secondary" onClick={handleAdd}>+ &lsquo;{trimmed}&rsquo; 추가</Button>
        )}
      </div>
    </div>
  );
}
