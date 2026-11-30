"use client";

import { useRef } from "react";
import { Controller, useFieldArray, type UseFormReturn } from "react-hook-form";
import { BELTS, SPARRING_RESULTS, type Technique } from "@/lib/db";
import { BELT_LABELS, RESULT_LABELS, type RecordInput, type SparringInput } from "@/lib/record";
import { Button } from "@/components/ui/button";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";

import { SELECT_CLASS } from "@/components/ui/select-class";

export { SELECT_CLASS };

// 교본에서 서브미션이 아닌 기술(스윕·이스케이프 등)은 탭을 받아 내는 기술이 아니라 스파링 결과 목록에서 뺀다. 직접 추가한 기술은 그대로 둔다.
const NON_SUBMISSIONS = new Set(TECHNIQUE_INDEX.filter((t) => t.type !== "서브미션").map((t) => t.nameKo));

const ROW_GRID = "grid grid-cols-[2.75rem_minmax(0,1fr)_minmax(0,1.25fr)] gap-2";

// F-04: 한 줄 = 서브미션 1건. 상대는 벨트만 기록하고 이름은 받지 않는다.
// techniques: 이름순 기술 목록 (기록 화면이 폼 값과 함께 한 번에 읽어 넘긴다).
export function SparringFields({ form, techniques }: { form: UseFormReturn<RecordInput>; techniques: Technique[] }) {
  const { control, register, getValues, watch, formState } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "sparring" });
  const rows = watch("sparring");
  // 예전 기록에서 고른 기술은 서브미션이 아니어도 남겨, 기록을 고칠 때 값이 사라지지 않게 한다.
  const chosen = new Set(rows.map((s) => s.techniqueId));
  const submissions = techniques.filter((t) => !NON_SUBMISSIONS.has(t.nameKo) || chosen.has(t.id ?? 0));
  // 오늘 체크한 기술로 끝나는 경우가 많아 맨 위에 모은다 (가나다순 55개를 한 손으로 내리지 않게).
  const checked = new Set(watch("techniqueIds") ?? []);
  const today = submissions.filter((t) => checked.has(t.id ?? 0));
  const listRef = useRef<HTMLDivElement>(null);

  function addRow() {
    const prev = getValues("sparring").at(-1);
    const next: SparringInput = prev
      ? { ...prev, roundNo: prev.roundNo + 1 }
      : { roundNo: 1, partnerBelt: "white", result: "tapped", techniqueId: 0 };
    append(next);
    // 새 줄이 하단 고정 저장 버튼에 가려지지 않게 화면 가운데로 올린다 (그려진 다음 칸에서).
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      [...(listRef.current?.querySelectorAll("[data-sparring-row]") ?? [])].at(-1)?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    });
  }

  return (
    <div ref={listRef} className="space-y-3">
      {/* 칸 안에는 값만 보여서 "1"이 무엇인지 모르므로, 줄 위에 칸 이름을 한 번 적는다 (화면 낭독기는 각 칸의 aria-label을 읽는다) */}
      {fields.length > 0 && (
        <>
          {/* 좁은 폰에서 칸 안 글자가 잘리지 않게 결과는 "성공/당함"만 두고 뜻은 위에 한 번 적는다 */}
          <p className="text-xs text-muted-foreground">성공 = 상대가 탭, 당함 = 내가 탭</p>
          <div aria-hidden className={`${ROW_GRID} px-3 text-xs text-muted-foreground`}>
            <span>라운드</span><span>상대 벨트</span><span>결과</span>
          </div>
        </>
      )}
      {fields.map((field, index) => {
        const rowError = formState.errors.sparring?.[index];
        const message = rowError?.techniqueId?.message ?? rowError?.roundNo?.message;
        return (
        <div key={field.id} data-sparring-row className={`${ROW_GRID} rounded-lg border p-3`}>
          <input type="number" min={1} inputMode="numeric" aria-label="라운드" className={`${SELECT_CLASS} text-center`}
            {...register(`sparring.${index}.roundNo`, { valueAsNumber: true })} />
          <select aria-label="상대 벨트" className={SELECT_CLASS} {...register(`sparring.${index}.partnerBelt`)}>
            {BELTS.map((b) => <option key={b} value={b}>{BELT_LABELS[b]}</option>)}
          </select>
          <select aria-label="결과" className={SELECT_CLASS} {...register(`sparring.${index}.result`)}>
            {SPARRING_RESULTS.map((r) => <option key={r} value={r}>{RESULT_LABELS[r]}</option>)}
          </select>
          {/* 기술 이름이 길어(최대 19자) 한 줄을 다 쓴다. 고른 뒤에도 이름이 끝까지 보여야 맞게 골랐는지 안다 */}
          {/* 위에서 기술을 체크하면 목록 묶음이 바뀌어 칸이 다시 그려진다 — 값을 폼이 쥐고 있어야 화면과 저장값이 어긋나지 않는다 */}
          <Controller control={control} name={`sparring.${index}.techniqueId`} render={({ field: { value, onChange, onBlur, name, ref } }) => (
            <select aria-label="서브미션 기술" className={`${SELECT_CLASS} col-span-3`} name={name} ref={ref} onBlur={onBlur}
              value={value} onChange={(e) => onChange(Number(e.target.value))}>
              <option value={0}>기술 선택</option>
              {today.length > 0 ? (
                <>
                  <optgroup label="오늘 체크한 기술">{today.map((t) => <option key={t.id} value={t.id}>{t.nameKo}</option>)}</optgroup>
                  <optgroup label="전체 기술">{submissions.filter((t) => !checked.has(t.id ?? 0)).map((t) => <option key={t.id} value={t.id}>{t.nameKo}</option>)}</optgroup>
                </>
              ) : submissions.map((t) => <option key={t.id} value={t.id}>{t.nameKo}</option>)}
            </select>
          )} />
          {/* "+ 추가"는 앞 줄 기술까지 복사한다 — 바꾸는 걸 잊고 같은 기술로 저장하지 않게 알려 준다 */}
          {index > 0 && rows[index]?.techniqueId > 0 && rows[index].techniqueId === rows[index - 1]?.techniqueId && (
            <p className="col-span-3 text-xs text-muted-foreground">앞 줄과 같은 기술이에요. 다르면 바꿔 주세요</p>
          )}
          {message && <p className="col-span-3 text-sm text-destructive">{message}</p>}
          <Button type="button" variant="ghost" size="sm" className="col-span-3 -mb-1 justify-self-end text-muted-foreground" aria-label={`${index + 1}번째 스파링 결과 삭제`} onClick={() => remove(index)}>삭제</Button>
        </div>
        );
      })}
      <Button type="button" variant="outline" className="w-full" onClick={addRow}>+ 스파링 결과 추가</Button>
    </div>
  );
}
