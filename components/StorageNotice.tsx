"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/db";

// 기기 저장소(IndexedDB)를 열 수 없으면(사파리 비공개 탐색·저장 공간 부족·브라우저 차단) 화면들이 "불러오는 중"이나 빈 화면에 멈춘다.
// 앱 전체에서 한 번 열어 보고, 실패하면 이유와 해결 방법을 맨 위에 보여 준다.
export function StorageNotice() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    db.open().catch(() => setFailed(true));
  }, []);

  if (!failed) return null;
  return (
    <div role="alert" className="mx-auto max-w-md px-4 pt-4">
      <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
        <p className="font-semibold">이 브라우저에서는 기록을 저장하거나 불러올 수 없어요.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
          <li>사파리 &lsquo;비공개 탐색&rsquo; 창이면 일반 창에서 열어 주세요.</li>
          <li>폰 저장 공간이 거의 찼다면 공간을 비운 뒤 다시 열어 주세요.</li>
          <li>그래도 안 되면 다른 브라우저(크롬·사파리)로 열어 주세요.</li>
        </ul>
      </div>
    </div>
  );
}
