"use client";

import { useEffect, useState } from "react";
import { TECHNIQUE_IMAGE_URLS, countSavedImages, saveAllImages } from "@/lib/offlineImages";
import { Button } from "@/components/ui/button";

const TOTAL = TECHNIQUE_IMAGE_URLS.length;
const APPROX_SIZE = "약 5.5MB"; // public/techniques 전체 용량

// 도장에서 신호가 약해도 모든 기술 그림을 볼 수 있게 미리 받아 둔다 (사용자가 누를 때만, 앱 업데이트 후에도 유지).
export function OfflineSection() {
  const [saved, setSaved] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    countSavedImages().then(setSaved).catch(() => setSaved(0));
  }, []);

  async function handleSave() {
    setBusy(true);
    setError("");
    try {
      await saveAllImages(setSaved);
      setSaved(await countSavedImages());
    } catch (e) {
      setError(e instanceof Error ? e.message : "그림을 받지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  const complete = saved === TOTAL;
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">
        기술 그림은 처음 열 때 받아 둡니다. 신호가 약한 도장에서도 모든 그림을 보려면 와이파이에서 미리 받아 두세요 ({APPROX_SIZE}).
      </p>
      <p className="text-sm">저장된 기술 그림: <b>{saved ?? "-"}</b> / {TOTAL}장</p>
      <Button type="button" variant="outline" className="w-full" disabled={busy || complete || saved === null} onClick={handleSave}>
        {complete ? "모두 받아 두었습니다" : busy ? `받는 중… ${saved ?? 0}/${TOTAL}` : "기술 그림 미리 받기"}
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error} 연결을 확인하고 다시 눌러 주세요.</p>}
    </div>
  );
}
