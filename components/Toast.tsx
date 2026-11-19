"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BodyPortal } from "@/components/BodyPortal";

// 화면을 옮긴 뒤 잠깐 보여 줄 안내 (예: 기록 저장 후 홈에서 "기록을 저장했어요").
const TOAST_KEY = "matnote.toast";
const TOAST_MS = 2500;

export function queueToast(message: string) {
  try {
    sessionStorage.setItem(TOAST_KEY, message);
  } catch {
    // 저장소가 막히면 안내 없이 넘어간다.
  }
}

function takeToast() {
  try {
    const message = sessionStorage.getItem(TOAST_KEY) ?? "";
    sessionStorage.removeItem(TOAST_KEY);
    return message;
  } catch {
    return "";
  }
}

export function Toast() {
  const pathname = usePathname();
  const [message, setMessage] = useState("");
  useEffect(() => {
    const next = takeToast();
    if (!next) return;
    setMessage(next);
    const hide = setTimeout(() => setMessage(""), TOAST_MS);
    return () => clearTimeout(hide);
  }, [pathname]);
  if (!message) return null;
  return (
    <BodyPortal>
      <p role="status" className="fade-in-only pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-sm rounded-full bg-foreground px-4 py-3 text-center text-sm font-medium text-background shadow-lg">
        {message}
      </p>
    </BodyPortal>
  );
}
