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

// 검색 결과는 이만큼만 보여 준다 ("ㄱ" 한 글자에 수십 개가 쏟아지지 않게). 더 치면 좁혀진다.
const RESULT_LIMIT = 20;
// 자음·모음만 있는 이름(ㄱ, ㅇㅂ)은 초성 검색이지 새 기술 이름이 아니다
const BARE_JAMO = /[ㄱ-ㅎㅏ-ㅣ]/;

export function TechniquePicker({ techniques, quickIds, selectedIds, onToggle }: TechniquePickerProps) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim();

  const matched = trimmed ? techniques.filter((t) => matchesTechnique(t, trimmed)) : []; // 초성 검색 포함 (ㅇㅂ → 암바)
  const visible = trimmed
    ? matched.slice(0, RESULT_LIMIT)
    : [ // 빠른 선택은 정해 둔 순서(자주 쓴 것 → 기본기) 그대로, 그 뒤에 고른 기술
      ...quickIds.flatMap((id) => techniques.find((t) => t.id === id) ?? []),
      ...techniques.filter((t) => selectedIds.includes(t.id!) && !quickIds.includes(t.id!)),
    ];
  const canAdd = trimmed !== "" && !BARE_JAMO.test(trimmed) && !techniques.some((t) => t.nameKo === trimmed);

  // 검색칸에서 엔터(폰 키보드 "완료")를 누르면 기록 전체가 저장돼 버리지 않게 막는다.
  // 대신 이름이 똑같거나 검색 결과가 하나뿐이면 그 기술을 고르고, 맞는 기술이 없으면 새 기술로 추가한다.
  function handleEnter(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const pick = visible.find((t) => t.nameKo === trimmed) ?? (visible.length === 1 ? visible[0] : undefined);
    if (pick) {
      if (!selectedIds.includes(pick.id!)) onToggle(pick.id!);
      setQuery("");
    } else if (canAdd && visible.length === 0) handleAdd();
  }

  async function handleAdd() {
    const id = await addCustomTechnique(trimmed);
    if (!selectedIds.includes(id)) onToggle(id);
    setQuery("");
  }

  return (
    <div className="space-y-2">
      <Input name="technique-query" aria-label="배운 기술 검색 또는 새 기술 이름" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={handleEnter} enterKeyHint="done" placeholder="기술 검색 또는 새 기술 이름" />
      <div className="flex flex-wrap gap-2">
        {visible.map((t) => (
          <Button key={t.id} type="button" size="sm" variant={selectedIds.includes(t.id!) ? "default" : "outline"}
            aria-pressed={selectedIds.includes(t.id!)} onClick={() => onToggle(t.id!)}>
            {t.nameKo}
          </Button>
        ))}
        {matched.length > RESULT_LIMIT && <p className="w-full text-xs text-muted-foreground">{matched.length}개 중 {RESULT_LIMIT}개만 보여요. 조금 더 입력해 보세요.</p>}
        {canAdd && (
          <Button type="button" size="sm" variant="secondary" onClick={handleAdd}>+ &lsquo;{trimmed}&rsquo; 추가</Button>
        )}
      </div>
    </div>
  );
}
