"use client";

import { useState, useSyncExternalStore } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { addSampleRecords, countSampleRecords, removeSampleRecords, SAMPLE_NOTE_PREFIX } from "@/lib/sampleData";
import { Button } from "@/components/ui/button";

const DEMO_HASH = "#demo";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

// 화면 확인용: 설정 주소 끝에 #demo 를 붙였을 때만 보인다 (일반 사용자에게는 숨김).
export function SampleDataSection() {
  const visible = useSyncExternalStore(subscribe, () => window.location.hash === DEMO_HASH, () => false);
  // 예시 목록은 기기 저장소 밖(localStorage)에 적으므로, 버튼 처리 뒤 version을 올려 개수를 다시 센다
  const [version, setVersion] = useState(0);
  const count = useLiveQuery(countSampleRecords, [version]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  if (!visible) return null;

  async function run(action: () => Promise<number>, done: (n: number) => string) {
    setBusy(true);
    try {
      setMessage(done(await action()));
    } catch {
      setMessage("처리하지 못했어요. 다시 눌러 주세요.");
    } finally {
      setVersion((v) => v + 1);
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3 rounded-lg border border-dashed p-3">
      <h2 className="font-bold">예시 기록 (화면 확인용)</h2>
      <p className="text-sm text-muted-foreground">
        여러 경우의 기록 10개를 넣어 화면을 확인해 봐요. 메모 앞에 &ldquo;{SAMPLE_NOTE_PREFIX}&rdquo;가 붙어요. 지울 때는 여기서 넣은 기록 중 고치지 않은 것만 지워져요. 지금 {count ?? 0}개
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" disabled={busy} onClick={() => run(addSampleRecords, (n) => `예시 기록 ${n}개를 넣었어요.`)}>예시 기록 넣기</Button>
        <Button type="button" variant="outline" disabled={busy || !count} onClick={() => window.confirm(`예시 기록 ${count}개를 지울까요? 내용을 고친 예시와 직접 쓴 기록은 그대로 남아요.`) && run(removeSampleRecords, (n) => `예시 기록 ${n}개를 지웠어요.`)}>예시만 지우기</Button>
      </div>
      {message && <p role="status" className="text-sm">{message}</p>}
    </section>
  );
}
