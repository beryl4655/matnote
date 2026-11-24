"use client";

import { useState } from "react";
import Link from "next/link";
import type { RecordInput } from "@/lib/record";
import { SESSION_TYPE_LABELS } from "@/lib/constants";
import { addTechniqueToRecord, deleteRecord, saveRecord } from "@/lib/recordStore";
import { localIsoDate } from "@/lib/date";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/Toast";

export type QuickTechnique = { id: number; nameKo: string };

// 저장 직후: 오늘 배운 기술을 한 번 눌러 더한다. 기술이 있어야 다음 주 "다시 보기"에 나온다.
function SavedPanel({ savedId, quick, onUndo, onDone }: { savedId: number; quick: QuickTechnique[]; onUndo: () => void; onDone: () => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [failed, setFailed] = useState(false);

  async function pick(id: number) {
    setFailed(false);
    try {
      await addTechniqueToRecord(savedId, id);
      setPicked((prev) => [...prev, id]);
    } catch {
      setFailed(true); // 기록은 저장돼 있으니 다시 누르거나 수정 화면에서 더할 수 있다
    }
  }

  return (
    <div role="status" className="mt-2 space-y-2 rounded-lg border p-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">오늘 기록을 저장했어요.</span>
        <Button size="sm" variant="ghost" onClick={onUndo}>되돌리기</Button>
      </div>
      <p className="text-muted-foreground">오늘 배운 기술을 눌러 더하면 다음 주에 다시 보여 드려요.</p>
      <div className="flex flex-wrap gap-1.5">
        {quick.map((t) => (
          <button key={t.id} type="button" aria-pressed={picked.includes(t.id)} disabled={picked.includes(t.id)} onClick={() => pick(t.id)}
            className="flex min-h-11 items-center rounded-full border px-3 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background">
            {picked.includes(t.id) ? "✓ " : ""}{t.nameKo}
          </button>
        ))}
        <Link href={`/record/?id=${savedId}`} className="flex min-h-11 items-center rounded-full border border-dashed px-3 text-muted-foreground">다른 기술·메모&nbsp;›</Link>
      </div>
      {failed && <p role="alert" className="text-destructive">기술을 더하지 못했어요. 다시 눌러 주세요. 기록은 저장돼 있어요.</p>}
      <Button size="sm" variant="outline" className="w-full" onClick={onDone}>완료</Button>
    </div>
  );
}

// 홈 "빠른 기록": 오늘 날짜 + 직전 기록과 같은 유형·시간으로 한 번에 저장한다. 잘못 눌렀으면 되돌린다.
// defaults·todayCount·quick은 홈이 한 번에 읽어 넘긴다 (버튼이 늦게 끼어들어 아래 카드가 밀리지 않게).
export function QuickLog({ defaults, todayCount, quick }: { defaults: RecordInput; todayCount: number; quick: QuickTechnique[] }) {
  const [savedId, setSavedId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function save() {
    setBusy(true);
    setFailed(false);
    try {
      // 화면을 띄워 둔 채 날짜가 바뀌어도 누른 날로 저장한다.
      setSavedId(await saveRecord({ ...defaults, date: localIsoDate() }));
    } catch {
      setFailed(true); // 저장 공간 부족 등: 버튼은 다시 누를 수 있게 두고 알린다
    } finally {
      setBusy(false);
    }
  }

  async function undo() {
    if (savedId === null) return;
    await deleteRecord(savedId);
    setSavedId(null);
    showToast("방금 기록을 취소했어요");
  }

  if (savedId !== null) return <SavedPanel savedId={savedId} quick={quick} onUndo={undo} onDone={() => setSavedId(null)} />;
  return (
    <>
      <Button variant="outline" className="mt-2 w-full" disabled={busy} onClick={save}>
        ⚡ 빠른 기록: 오늘 {SESSION_TYPE_LABELS[defaults.type]} {defaults.durationMin}분
      </Button>
      {failed && <p role="alert" className="mt-1 text-center text-xs text-destructive">저장하지 못했어요. 폰 저장 공간을 확인하고 다시 눌러 주세요.</p>}
      {/* 같은 날 두 번 누르는 실수를 줄이려고 오늘 이미 쓴 기록 수를 알려 준다 (하루 두 번 수련은 그대로 가능). */}
      {todayCount > 0 && <p className="mt-1 text-center text-xs text-muted-foreground">오늘 이미 {todayCount}건 기록했어요.</p>}
    </>
  );
}
