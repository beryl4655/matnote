"use client";

import { useEffect, useRef, useState } from "react";
import type { RecordInput } from "@/lib/record";
import { SESSION_TYPE_LABELS } from "@/lib/constants";
import { deleteRecord, saveRecord } from "@/lib/recordStore";
import { localIsoDate } from "@/lib/date";
import { Button } from "@/components/ui/button";

const UNDO_MS = 5000;

// 홈 "빠른 기록": 오늘 날짜 + 직전 기록과 같은 유형·시간으로 한 번에 저장한다. 잘못 눌렀으면 5초 안에 되돌린다.
// defaults·todayCount는 홈이 한 번에 읽어 넘긴다 (버튼이 늦게 끼어들어 아래 카드가 밀리지 않게).
export function QuickLog({ defaults, todayCount }: { defaults: RecordInput; todayCount: number }) {
  const [savedId, setSavedId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function save() {
    setBusy(true);
    setFailed(false);
    let id: number;
    try {
      // 화면을 띄워 둔 채 날짜가 바뀌어도 누른 날로 저장한다.
      id = await saveRecord({ ...defaults, date: localIsoDate() });
    } catch {
      setFailed(true); // 저장 공간 부족 등: 버튼은 다시 누를 수 있게 두고 알린다
      return;
    } finally {
      setBusy(false);
    }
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
      {/* 같은 날 두 번 누르는 실수를 줄이려고 오늘 이미 쓴 기록 수를 알려 준다 (하루 두 번 수련은 그대로 가능). */}
      {failed && <p role="alert" className="mt-1 text-center text-xs text-destructive">저장하지 못했어요. 폰 저장 공간을 확인하고 다시 눌러 주세요.</p>}
      {todayCount > 0 && <p className="mt-1 text-center text-xs text-muted-foreground">오늘 이미 {todayCount}건 기록했어요.</p>}
    </>
  );
}
