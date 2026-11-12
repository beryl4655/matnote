"use client";

import { useEffect } from "react";

// 서버가 없으므로 브라우저 저장소가 유일한 데이터 보관처다. 자동 정리되지 않도록 유지 요청을 보낸다.
export function AppInit() {
  useEffect(() => {
    navigator.storage?.persist?.();
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
    }
  }, []);
  return null;
}
