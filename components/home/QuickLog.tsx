"use client";

import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import type { RecordInput } from "@/lib/record";
import { SESSION_TYPE_LABELS } from "@/lib/constants";
import { deleteRecord, loadRecordDefaults, saveRecord } from "@/lib/recordStore";
import { localIsoDate } from "@/lib/date";
import { Button } from "@/components/ui/button";

const UNDO_MS = 5000;

// 홈 "빠른 기록": 오늘 날짜 + 직전 기록과 같은 유형·시간으로 한 번에 저장한다. 잘못 눌렀으면 5초 안에 되돌린다.
export function QuickLog() {
  const [defaults, setDefaults] = useState<RecordInput | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // 같은 날 두 번 누르는 실수를 줄이려고 오늘 이미 쓴 기록 수를 알려 준다 (하루 두 번 수련은 그대로 가능).
  const todayCount = useLiveQuery(() => db.sessions.where("date").equals(localIsoDate()).count());

  useEffect(() => {
    loadRecordDefaults().then(setDefaults);
    return () => clearTimeout(timer.current);
  }, []);

  async function save() {
    if (!defaults) return;
    setBusy(true);
    // 화면을 띄워 둔 채 날짜가 바뀌어도 누른 날로 저장한다.
    const id = await saveRecord({ ...defaults, date: localIsoDate() });
    setBusy(false);
    setSavedId(id);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSavedId(null), UNDO_MS);
  }

  async function undo() {
    if (savedId === null) return;
    clearTimeout(timer.current);
    await deleteRecord(savedId);
    setSavedId(null);
  }

  if (!defaults) return null;
  if (savedId !== null) {
    return (
      <div role="status" className="mt-2 flex min-h-12 items-center justify-between rounded-lg border px-3 text-sm">
        <span>오늘 기록을 저장했어요.</span>
        <Button size="sm" variant="ghost" onClick={undo}>되돌리기</Button>
      </div>
    );
  }
  return (
    <>
      <Button variant="outline" className="mt-2 w-full" disabled={busy} onClick={save}>
        ⚡ 빠른 기록: 오늘 {SESSION_TYPE_LABELS[defaults.type]} {defaults.durationMin}분
      </Button>
      {!!todayCount && <p className="mt-1 text-center text-xs text-muted-foreground">오늘 이미 {todayCount}건 기록했어요.</p>}
    </>
  );
}
