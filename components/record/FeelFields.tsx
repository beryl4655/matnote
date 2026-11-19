"use client";

import type { UseFormReturn } from "react-hook-form";
import type { Technique } from "@/lib/db";
import type { RecordInput } from "@/lib/record";
import { SATISFACTION_MAX } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Feel = "good" | "hard";
const FIELD: Record<Feel, "goodTechniqueIds" | "hardTechniqueIds"> = { good: "goodTechniqueIds", hard: "hardTechniqueIds" };
const FEEL_LABEL: Record<Feel, string> = { good: "잘 됨", hard: "어려웠음" };
const SCORES = Array.from({ length: SATISFACTION_MAX }, (_, i) => i + 1);

const chip = (on: boolean) => cn("min-h-11 min-w-11 rounded-full border px-3 text-sm", on ? "border-foreground bg-foreground text-background" : "text-muted-foreground");

// 체크한 기술마다 "잘 됨 / 어려웠음" (둘 중 하나, 다시 누르면 해제). 쌓이면 인사이트의 "나와 잘 맞는 기술"이 된다.
function TechniqueFeel({ form, techniques }: { form: UseFormReturn<RecordInput>; techniques: Technique[] }) {
  const { watch, setValue } = form;
  const checked = watch("techniqueIds") ?? [];
  const good = watch("goodTechniqueIds") ?? [];
  const hard = watch("hardTechniqueIds") ?? [];
  if (checked.length === 0) return null;

  function toggle(id: number, feel: Feel) {
    const mine = feel === "good" ? good : hard;
    const other = feel === "good" ? hard : good;
    const otherFeel: Feel = feel === "good" ? "hard" : "good";
    setValue(FIELD[feel], mine.includes(id) ? mine.filter((x) => x !== id) : [...mine, id], { shouldDirty: true });
    if (other.includes(id)) setValue(FIELD[otherFeel], other.filter((x) => x !== id), { shouldDirty: true });
  }

  return (
    <ul className="divide-y rounded-lg border">
      {checked.map((id) => {
        const name = techniques.find((t) => t.id === id)?.nameKo ?? "기술";
        return (
          <li key={id} className="flex items-center gap-2 py-1.5 pl-3 pr-1.5">
            <span className="min-w-0 flex-1 break-keep text-sm">{name}</span>
            {(["good", "hard"] as const).map((feel) => {
              const on = (feel === "good" ? good : hard).includes(id);
              return <button key={feel} type="button" aria-pressed={on} aria-label={`${name} ${FEEL_LABEL[feel]}`} onClick={() => toggle(id, feel)} className={chip(on)}>{FEEL_LABEL[feel]}</button>;
            })}
          </li>
        );
      })}
    </ul>
  );
}

// 오늘 수련 만족도 1~5. 다시 누르면 지워진다 (선택 항목).
function Satisfaction({ form }: { form: UseFormReturn<RecordInput> }) {
  const { watch, setValue } = form;
  const score = watch("satisfaction");
  return (
    <div className="space-y-1">
      <div className="flex gap-1.5" role="group" aria-label="오늘 수련 만족도">
        {SCORES.map((n) => (
          <button key={n} type="button" aria-pressed={score === n} aria-label={`만족도 ${n}점`}
            onClick={() => setValue("satisfaction", score === n ? undefined : n, { shouldDirty: true })}
            className={cn("min-h-11 min-w-0 flex-1 rounded-full border text-base", score === n ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>{n}</button>
        ))}
      </div>
      <div className="flex justify-between px-1 text-xs text-muted-foreground"><span>아쉬웠어요</span><span>최고였어요</span></div>
    </div>
  );
}

export function FeelFields({ form, techniques }: { form: UseFormReturn<RecordInput>; techniques: Technique[] }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-medium">오늘은 어땠나요? <span className="font-normal text-muted-foreground">(선택)</span></h2>
        <p className="text-xs text-muted-foreground">쌓이면 인사이트에서 나와 잘 맞는 기술을 알려 드려요.</p>
      </div>
      <Satisfaction form={form} />
      <TechniqueFeel form={form} techniques={techniques} />
    </section>
  );
}
