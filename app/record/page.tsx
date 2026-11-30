"use client";

import { Suspense, useEffect, useRef, useState } from "react";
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
import { FeelFields } from "@/components/record/FeelFields";
import { TechniquePicker } from "@/components/record/TechniquePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { DateBox } from "@/components/ui/date-box";
import { koreanDate, localIsoDate } from "@/lib/date";
import { shiftDays } from "@/lib/insights";
import { canonical, clearDraft, draftKey, readDraft, writeDraft } from "@/lib/recordDraft";
import { queueToast, showToast } from "@/components/Toast";
import { canGoBackInApp } from "@/lib/navHistory";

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
    <div className="mt-2 flex items-center gap-2">
      <span className="text-xs text-muted-foreground">빠른 선택</span>
      {QUICK_DURATIONS.map((m) => (
        <button key={m} type="button" aria-pressed={current === m}
          onClick={() => form.setValue("durationMin", m, { shouldValidate: true })}
          className={cn("min-h-11 rounded-full border px-3 text-sm", current === m ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
          {m}분
        </button>
      ))}
    </div>
  );
}

// 수련은 대부분 오늘·어제 일을 적으므로 달력을 돌리지 않고 한 번에 고르게 한다.
const QUICK_DAYS = [{ label: "오늘", delta: 0 }, { label: "어제", delta: -1 }, { label: "그제", delta: -2 }];

// "11월 17일(화)" — 올해가 아니면 연도를 앞에 붙인다
function recordDateLabel(iso: string) {
  const year = iso.slice(0, 4);
  return year === localIsoDate().slice(0, 4) ? koreanDate(iso) : `${year}년 ${koreanDate(iso)}`;
}

function DateFieldWithChips({ form }: { form: UseFormReturn<RecordInput> }) {
  const value = form.watch("date");
  const today = localIsoDate();
  const set = (v: string) => form.setValue("date", v, { shouldValidate: true, shouldDirty: true });
  form.register("date");
  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <span className="text-sm font-medium">날짜</span>
        {/* 아이폰 날짜 칸이 영역을 벗어나지 않도록 설정의 승급일과 같은 날짜 상자를 쓴다 */}
        <DateBox ariaLabel="수련 날짜" name="date" value={value ?? ""} onChange={set} max={today} format={recordDateLabel} clearable={false} />
        {form.formState.errors.date?.message && <span className="block text-sm text-destructive">{form.formState.errors.date.message}</span>}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">빠른 선택</span>
        {QUICK_DAYS.map(({ label, delta }) => {
          const day = shiftDays(today, delta);
          return (
            <button key={label} type="button" aria-pressed={value === day} onClick={() => set(day)}
              className={cn("min-h-11 rounded-full border px-3 text-sm", value === day ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SessionFields({ form }: { form: UseFormReturn<RecordInput> }) {
  const { register, formState: { errors } } = form;
  return (
    <div className="space-y-3">
      <DateFieldWithChips form={form} />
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

// 임시 저장 뒤에 합쳐지거나 없어진 기술 번호는 뺀다
async function existingIds(ids: number[]) {
  return (await db.techniques.bulkGet(ids)).flatMap((t) => (t?.id !== undefined ? [t.id] : []));
}

async function loadInitialValues(editId?: number, techniqueName?: string, presetDate?: string) {
  const existing = editId ? await loadRecordForEdit(editId) : undefined;
  if (existing) return existing;
  const defaults = await loadRecordDefaults(techniqueName);
  return presetDate ? { ...defaults, date: presetDate } : defaults;
}

// 홈 띠의 요일 칸에서 들어오면 그 날짜로 쓴다. 형식이 틀리거나 앞으로 올 날짜면 무시한다 (기록은 오늘까지만).
// 형식만 보면 2025-02-31도 통과한다 — 날짜로 바꿨다 되돌려 같은지까지 본다 (없는 날은 다음 달로 넘어가 달라진다).
function validPresetDate(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value > localIsoDate()) return undefined;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && localIsoDate(date) === value ? value : undefined;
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

const LEAVE_NOTICE = "저장하지 않았어요. 다시 열면 이어서 쓸 수 있어요.";

// 저장하지 않고 화면을 떠나면 임시 저장이 남았다고 알려 준다 (말없이 나가면 쓴 게 사라진 줄 안다).
// 저장 성공·"새로 쓰기"는 임시 저장을 지우므로 알리지 않는다. 다른 화면으로 가면 그 화면에서, 같은 기록 화면(다른 기록)이면 바로 띄운다.
function useLeaveNotice(key: string, skip: boolean) {
  useEffect(() => () => {
    if (skip || !readDraft(key)) return;
    if (/^\/record\/?$/.test(window.location.pathname)) showToast(LEAVE_NOTICE);
    else queueToast(LEAVE_NOTICE);
  }, [key, skip]);
}

function RecordForm({ editId, techniqueName, presetDate }: { editId?: number; techniqueName?: string; presetDate?: string }) {
  const router = useRouter();
  const title = editId ? "기록 수정" : "기록 작성";
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false); // 저장 후 화면이 넘어가는 동안 다시 눌러 기록이 2건 생기지 않게
  const key = draftKey(editId);
  const initial = useRef<RecordInput | null>(null); // 처음 값 (임시 저장과 비교·"새로 쓰기"에 씀)
  const [restored, setRestored] = useState(false);
  const form = useForm<RecordInput>({
    resolver: zodResolver(recordSchema),
    defaultValues: async () => {
      initial.current = await loadInitialValues(editId, techniqueName, presetDate);
      // 기술 화면의 "이 기술로 기록"으로 들어오면 그 기술로 새로 쓴다 (임시 저장을 덮어쓰지 않게 불러오지도 않음)
      const draft = techniqueName ? null : readDraft(key);
      if (!draft) return initial.current;
      setRestored(true);
      // 쓰다 만 기록을 불러와도, 요일 칸에서 고른 날짜는 지킨다
      return { ...draft, ...(presetDate && { date: presetDate }), techniqueIds: await existingIds(draft.techniqueIds) };
    },
  });
  const { handleSubmit, watch, setValue, reset, formState: { isLoading, isSubmitting } } = form;

  // 고칠 때마다 임시 저장 (처음 값과 같아지면 지운다)
  useEffect(() => {
    if (techniqueName) return;
    const sub = watch((values) => {
      if (!initial.current) return;
      if (canonical(values) === canonical(initial.current)) clearDraft(key);
      else writeDraft(key, values);
    });
    return () => sub.unsubscribe();
  }, [watch, key, techniqueName]);

  useLeaveNotice(key, Boolean(techniqueName));

  function startOver() {
    clearDraft(key);
    if (initial.current) reset(initial.current);
    setRestored(false);
  }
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
      clearDraft(key);
      queueToast(editId ? "기록을 고쳤어요" : "기록을 저장했어요");
      // 고친 경우: 출발한 화면(홈·기록 목록·검색)으로 돌아간다 — 보던 위치·필터까지 그대로.
      if (editId && canGoBackInApp()) return router.back();
      // 작성 화면을 방문 기록에서 바꿔 치운다: 뒤로 가기로 빈 작성 화면에 돌아와 같은 기록을 또 남기지 않게
      router.replace(editId ? "/records/" : "/");
    } catch {
      setSaveError("저장하지 못했어요. 입력한 내용은 그대로 있으니 다시 눌러 주세요.");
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
        {restored && (
          <div role="status" className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
            <span>저장하지 않고 나갔던 기록을 불러왔어요.</span>
            <Button type="button" size="sm" variant="outline" className="shrink-0" onClick={startOver}>새로 쓰기</Button>
          </div>
        )}
        <SessionFields form={form} />
        <section className="space-y-2">
          <h2 className="text-sm font-medium">배운 기술</h2>
          <TechniquePicker techniques={lists.all} quickIds={lists.quickIds} selectedIds={techniqueIds} onToggle={toggleTechnique} />
        </section>
        <section className="space-y-2">
          <h2 className="text-sm font-medium">스파링</h2>
          <SparringFields form={form} techniques={lists.byName} />
        </section>
        <FeelFields form={form} techniques={lists.all} />
        <NoteField form={form} />
        {saveError && <p className="text-sm text-destructive">{saveError}</p>}
        {/* 수련 직후 한 손으로 빨리 남기도록 저장 버튼은 늘 하단 탭 바로 위에 보인다 (끝까지 내리지 않아도) */}
        <div className="sticky bottom-[calc(4rem+max(env(safe-area-inset-bottom),0.5rem)+1px)] z-10 -mx-4 border-t bg-background px-4 py-3">
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || saved}>저장</Button>
        </div>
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
  const presetDate = editId ? undefined : validPresetDate(params.get("date"));
  return <RecordForm key={editId ?? `new-${techniqueName ?? ""}-${presetDate ?? ""}`} editId={editId} techniqueName={techniqueName} presetDate={presetDate} />;
}

export default function RecordPage() {
  return (
    <Suspense>
      <RecordFormByQuery />
    </Suspense>
  );
}
