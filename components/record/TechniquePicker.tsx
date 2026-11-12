"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type Technique } from "@/lib/db";
import { addCustomTechnique, loadQuickTechniqueIds } from "@/lib/record";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TechniquePickerProps {
  selectedIds: number[];
  onToggle: (id: number) => void;
}

function matches(technique: Technique, query: string) {
  const q = query.toLowerCase();
  return technique.nameKo.toLowerCase().includes(q) || (technique.nameEn?.toLowerCase().includes(q) ?? false);
}

export function TechniquePicker({ selectedIds, onToggle }: TechniquePickerProps) {
  const [query, setQuery] = useState("");
  const techniques = useLiveQuery(() => db.techniques.toArray()) ?? [];
  const quickIds = useLiveQuery(loadQuickTechniqueIds) ?? [];
  const trimmed = query.trim();

  const visible = trimmed
    ? techniques.filter((t) => matches(t, trimmed))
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
