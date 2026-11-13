"use client";

import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { useLiveQuery } from "dexie-react-hooks";
import { BELTS, SPARRING_RESULTS, db } from "@/lib/db";
import { BELT_LABELS, RESULT_LABELS, type RecordInput, type SparringInput } from "@/lib/record";
import { Button } from "@/components/ui/button";

export const SELECT_CLASS = "h-10 w-full rounded-md border border-input bg-transparent px-2 text-base";

// F-04: 한 줄 = 서브미션 1건. 상대는 벨트만 기록하고 이름은 받지 않는다.
export function SparringFields({ form }: { form: UseFormReturn<RecordInput> }) {
  const { control, register, getValues, formState } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "sparring" });
  const techniques = useLiveQuery(() => db.techniques.orderBy("nameKo").toArray());

  function addRow() {
    const prev = getValues("sparring").at(-1);
    const next: SparringInput = prev
      ? { ...prev, roundNo: prev.roundNo + 1, techniqueId: 0 }
      : { roundNo: 1, partnerBelt: "white", result: "tapped", techniqueId: 0 };
    append(next);
  }

  // 기술 옵션이 없을 때 select가 마운트되면 저장된 기술 값을 표시하지 못하므로 목록 로드 후 그린다.
  if (!techniques) return null;

  return (
    <div className="space-y-3">
      {fields.map((field, index) => {
        const rowError = formState.errors.sparring?.[index];
        const message = rowError?.techniqueId?.message ?? rowError?.roundNo?.message;
        return (
        <div key={field.id} className="grid grid-cols-[3.5rem_1fr_1fr] gap-2 rounded-lg border p-3">
          <input type="number" min={1} aria-label="라운드" className={SELECT_CLASS}
            {...register(`sparring.${index}.roundNo`, { valueAsNumber: true })} />
          <select aria-label="상대 벨트" className={SELECT_CLASS} {...register(`sparring.${index}.partnerBelt`)}>
            {BELTS.map((b) => <option key={b} value={b}>{BELT_LABELS[b]}</option>)}
          </select>
          <select aria-label="결과" className={SELECT_CLASS} {...register(`sparring.${index}.result`)}>
            {SPARRING_RESULTS.map((r) => <option key={r} value={r}>{RESULT_LABELS[r]}</option>)}
          </select>
          <select aria-label="서브미션 기술" className={`${SELECT_CLASS} col-span-2`}
            {...register(`sparring.${index}.techniqueId`, { valueAsNumber: true })}>
            <option value={0}>기술 선택</option>
            {techniques.map((t) => <option key={t.id} value={t.id}>{t.nameKo}</option>)}
          </select>
          <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>삭제</Button>
          {message && <p className="col-span-3 text-sm text-destructive">{message}</p>}
        </div>
        );
      })}
      <Button type="button" variant="outline" className="w-full" onClick={addRow}>+ 스파링 결과 추가</Button>
    </div>
  );
}
