"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SESSION_TYPES } from "@/lib/db";
import { NOTE_MAX_LENGTH, SESSION_TYPE_LABELS, loadRecordDefaults, loadRecordForEdit, recordSchema, saveRecord, type RecordInput } from "@/lib/record";
import { PageShell } from "@/components/PageShell";
import { SELECT_CLASS, SparringFields } from "@/components/record/SparringFields";
import { TechniquePicker } from "@/components/record/TechniquePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {error && <span className="block text-sm text-destructive">{error}</span>}
    </label>
  );
}

// 수련 시간은 대부분 이 중 하나라, 숫자 키보드 없이 한 번에 고르게 한다.
const QUICK_DURATIONS = [60, 90, 120];

function DurationChips({ form }: { form: UseFormReturn<RecordInput> }) {
  const current = form.watch("durationMin");
  return (
    <div className="mt-2 flex items-center gap-1.5">
      <span className="text-xs text-muted-foreground">빠른 선택</span>
      {QUICK_DURATIONS.map((m) => (
        <button key={m} type="button" aria-pressed={current === m}
          onClick={() => form.setValue("durationMin", m, { shouldValidate: true })}
          className={cn("min-h-10 rounded-full border px-3 text-sm", current === m ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
          {m}분
        </button>
      ))}
    </div>
  );
}

function SessionFields({ form }: { form: UseFormReturn<RecordInput> }) {
  const { register, formState: { errors } } = form;
  // 날짜(2026-11-13 + 달력 아이콘)가 잘리지 않게 날짜 칸을 가장 넓게 둔다.
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,0.75fr)] gap-2">
        <Field label="날짜" error={errors.date?.message}><Input type="date" {...register("date")} /></Field>
        <Field label="유형">
          <select className={SELECT_CLASS} {...register("type")}>
            {SESSION_TYPES.map((t) => <option key={t} value={t}>{SESSION_TYPE_LABELS[t]}</option>)}
          </select>
        </Field>
        <Field label="시간(분)" error={errors.durationMin?.message}>
          <Input type="number" inputMode="numeric" {...register("durationMin", { valueAsNumber: true })} />
        </Field>
      </div>
      <DurationChips form={form} />
    </div>
  );
}

async function loadInitialValues(editId?: number, techniqueName?: string) {
  const existing = editId ? await loadRecordForEdit(editId) : undefined;
  return existing ?? loadRecordDefaults(techniqueName);
}

function RecordForm({ editId, techniqueName }: { editId?: number; techniqueName?: string }) {
  const router = useRouter();
  const title = editId ? "기록 수정" : "기록 작성";
  const [saveError, setSaveError] = useState("");
  const form = useForm<RecordInput>({ resolver: zodResolver(recordSchema), defaultValues: () => loadInitialValues(editId, techniqueName) });
  const { register, handleSubmit, watch, setValue, formState: { errors, isLoading, isSubmitting } } = form;
  const techniqueIds = watch("techniqueIds") ?? [];

  function toggleTechnique(id: number) {
    const next = techniqueIds.includes(id) ? techniqueIds.filter((x) => x !== id) : [...techniqueIds, id];
    setValue("techniqueIds", next);
  }

  async function onSubmit(values: RecordInput) {
    try {
      await saveRecord(values, editId);
      router.push(editId ? "/records/" : "/");
    } catch {
      setSaveError("저장하지 못했습니다. 입력 내용은 그대로 있으니 다시 시도하세요.");
    }
  }

  if (isLoading) return <PageShell title={title}><p className="text-muted-foreground">불러오는 중…</p></PageShell>;

  return (
    <PageShell title={title}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <SessionFields form={form} />
        <section className="space-y-2">
          <h2 className="text-sm font-medium">배운 기술</h2>
          <TechniquePicker selectedIds={techniqueIds} onToggle={toggleTechnique} />
        </section>
        <section className="space-y-2">
          <h2 className="text-sm font-medium">스파링</h2>
          <SparringFields form={form} />
        </section>
        <Field label={`메모 (${NOTE_MAX_LENGTH}자 이내)`} error={errors.note?.message}>
          <Textarea rows={4} maxLength={NOTE_MAX_LENGTH} {...register("note")} />
        </Field>
        {saveError && <p className="text-sm text-destructive">{saveError}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>저장</Button>
      </form>
    </PageShell>
  );
}

// 정적 export에서는 동적 라우트 대신 ?id= 쿼리로 수정 대상을 받는다.
// 수정 화면에서 탭바 "+ 작성"을 눌러도 이전 입력이 남지 않도록 id별로 폼을 새로 만든다.
function RecordFormByQuery() {
  const params = useSearchParams();
  const editId = Number(params.get("id")) || undefined;
  const techniqueName = params.get("technique") ?? undefined;
  return <RecordForm key={editId ?? `new-${techniqueName ?? ""}`} editId={editId} techniqueName={techniqueName} />;
}

export default function RecordPage() {
  return (
    <Suspense>
      <RecordFormByQuery />
    </Suspense>
  );
}
