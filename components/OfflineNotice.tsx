"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

// 도장 안 신호가 약할 때 안심시키는 안내. 서버 렌더(빌드) 때는 온라인으로 본다.
export function OfflineNotice() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  if (online) return null;
  return (
    <p role="status" className="bg-amber-50 dark:bg-amber-950/60 px-4 py-2 text-center text-xs text-amber-900 dark:text-amber-200">
      오프라인입니다. 기록은 이 기기에 그대로 저장됩니다. 열어 본 적 없는 기술 그림은 연결되면 보입니다.
    </p>
  );
}
