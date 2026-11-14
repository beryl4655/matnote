"use client";

import { useState } from "react";
import { wipeAllData } from "@/lib/wipe";
import { Button } from "@/components/ui/button";

const CONFIRM_WORD = "삭제";

// 폰을 바꾸거나 남에게 줄 때 쓰는 전체 삭제. 잘못 누르지 않도록 "삭제"를 직접 입력해야 진행한다.
export function WipeSection() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleWipe() {
    const typed = window.prompt(
      `이 기기의 기록·메모·설정을 모두 지웁니다. 되돌릴 수 없으니 필요하면 먼저 백업 파일을 저장하세요. (이미 내려받은 백업·CSV 파일은 지워지지 않습니다.)\n\n계속하려면 "${CONFIRM_WORD}"를 입력하세요.`,
    );
    if (typed?.trim() !== CONFIRM_WORD) return;
    setBusy(true);
    setError("");
    try {
      await wipeAllData();
      window.location.href = "/";
    } catch {
      setError("다 지우지 못했습니다. 매트노트가 열린 다른 탭이나 앱 창을 모두 닫고 다시 눌러 주세요.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">폰을 바꾸거나 다른 사람에게 줄 때 이 기기에 남은 매트노트 기록을 모두 지웁니다.</p>
      <Button type="button" variant="outline" className="w-full border-destructive/50 text-destructive" disabled={busy} onClick={handleWipe}>
        {busy ? "지우는 중…" : "이 기기에서 매트노트 데이터 모두 지우기"}
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
