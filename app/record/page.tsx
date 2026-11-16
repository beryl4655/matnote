"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLiveQuery } from "dexie-react-hooks";
import { SESSION_TYPES, db } from "@/lib/db";
import { loadQuickTechniqueIds } from "@/lib/recordStore";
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
  // 휴대폰마다 날짜 입력칸의 기본 폭이 달라 좁은 칸에 넣으면 옆 칸을 침범한다. 날짜는 한 줄 전체, 유형·시간은 다음 줄에 둔다.
  return (
    <div className="space-y-2">
      <Field label="날짜" error={errors.date?.message}><Input type="date" {...register("date")} /></Field>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] gap-2">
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

// 기술 칩·스파링 기술 목록을 한 번에 읽는다. 따로 읽으면 칩이 늦게 끼어들어 아래 입력칸이 밀린다.
// editMissing: 수정하려던 기록이 이미 지워졌는지 (지운 뒤 뒤로 가기로 돌아온 경우 등) — 저장하면 지운 기록이 되살아나므로 막는다.
async function loadTechniqueLists(editId?: number) {
  const [all, quickIds, editMissing] = await Promise.all([
    db.techniques.toArray(),
    loadQuickTechniqueIds(),
    editId ? db.sessions.get(editId).then((s) => !s) : false,
  ]);
  const byName = [...all].sort((a, b) => (a.nameKo < b.nameKo ? -1 : a.nameKo > b.nameKo ? 1 : 0));
  return { all, byName, quickIds, editMissing };
}

async function loadInitialValues(editId?: number, techniqueName?: string) {
  const existing = editId ? await loadRecordForEdit(editId) : undefined;
  return existing ?? loadRecordDefaults(techniqueName);
}

// "무엇을 적을지 모르겠다"는 수련생이 많아, 누르면 3줄 틀을 넣어 준다. 메모 글자 그대로 저장돼 예전 기록·백업과 호환된다.
const NOTE_TEMPLATE = "배운 것: \n막힌 장면: \n다음에 해 볼 것: ";
const NOTE_TEMPLATE_MARK = "막힌 장면:";

function NoteField({ form }: { form: UseFormReturn<RecordInput> }) {
  const { register, watch, setValue, formState: { errors } } = form;
  const note = watch("note") ?? "";
  const withTemplate = note.trim() ? `${note.trimEnd()}\n${NOTE_TEMPLATE}` : NOTE_TEMPLATE;
  // 틀을 넣으면 글자 수 제한을 넘는 경우엔 버튼을 보여 주지 않는다 (넣은 뒤 저장 오류가 나지 않게).
  const canInsert = !note.includes(NOTE_TEMPLATE_MARK) && withTemplate.length <= NOTE_MAX_LENGTH;
  const insertTemplate = () => setValue("note", withTemplate, { shouldDirty: true });

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="record-note" className="text-sm font-medium">메모 ({NOTE_MAX_LENGTH}자 이내)</label>
        {canInsert && <Button type="button" size="sm" variant="outline" onClick={insertTemplate}>3줄 틀 넣기</Button>}
      </div>
      <Textarea id="record-note" rows={4} maxLength={NOTE_MAX_LENGTH} placeholder="오늘 배운 것, 막힌 장면, 다음에 해 볼 것을 한 줄씩 적어 보세요." {...register("note")} />
      {errors.note?.message && <span className="block text-sm text-destructive">{errors.note.message}</span>}
    </div>
  );
}

function RecordForm({ editId, techniqueName }: { editId?: number; techniqueName?: string }) {
  const router = useRouter();
  const title = editId ? "기록 수정" : "기록 작성";
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false); // 저장 후 화면이 넘어가는 동안 다시 눌러 기록이 2건 생기지 않게
  const form = useForm<RecordInput>({ resolver: zodResolver(recordSchema), defaultValues: () => loadInitialValues(editId, techniqueName) });
  const { handleSubmit, watch, setValue, formState: { isLoading, isSubmitting } } = form;
  const techniqueIds = watch("techniqueIds") ?? [];
  const lists = useLiveQuery(() => loadTechniqueLists(editId), [editId]);

  function toggleTechnique(id: number) {
    const next = techniqueIds.includes(id) ? techniqueIds.filter((x) => x !== id) : [...techniqueIds, id];
    setValue("techniqueIds", next);
  }

  async function onSubmit(values: RecordInput) {
    try {
      await saveRecord(values, editId);
      setSaved(true);
      router.push(editId ? "/records/" : "/");
    } catch {
      setSaveError("저장하지 못했습니다. 입력 내용은 그대로 있으니 다시 시도하세요.");
    }
  }

  // 스파링 기술 select는 목록이 있어야 저장된 값을 표시하므로, 목록까지 읽은 뒤 폼을 그린다.
  if (isLoading || !lists) return <PageShell title={title}><p className="loading-delayed text-muted-foreground">불러오는 중…</p></PageShell>;

  if (lists.editMissing) {
    return (
      <PageShell title={title}>
        <p className="text-muted-foreground">이 기록은 지워졌거나 찾을 수 없어요.</p>
        <Button asChild size="lg" className="mt-4 w-full"><Link href="/records/">기록 목록으로</Link></Button>
      </PageShell>
    );
  }

  return (
    <PageShell title={title}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <SessionFields form={form} />
        <section className="space-y-2">
          <h2 className="text-sm font-medium">배운 기술</h2>
          <TechniquePicker techniques={lists.all} quickIds={lists.quickIds} selectedIds={techniqueIds} onToggle={toggleTechnique} />
        </section>
        <section className="space-y-2">
          <h2 className="text-sm font-medium">스파링</h2>
          <SparringFields form={form} techniques={lists.byName} />
        </section>
        <NoteField form={form} />
        {saveError && <p className="text-sm text-destructive">{saveError}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || saved}>저장</Button>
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
