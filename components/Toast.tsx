"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BodyPortal } from "@/components/BodyPortal";

// 짧은 안내는 화면 아래 토스트로 잠깐(최대 3초)만 보여 준다. 화면에 문구가 남아 자리를 차지하지 않게.
const TOAST_KEY = "matnote.toast";
const TOAST_EVENT = "matnote:toast";
const TOAST_MS = 3000;

// 화면을 옮긴 뒤 보여 줄 안내 (예: 기록 저장 후 홈에서 "기록을 저장했어요").
export function queueToast(message: string) {
  try {
    sessionStorage.setItem(TOAST_KEY, message);
  } catch {
    // 저장소가 막히면 안내 없이 넘어간다.
  }
}

// 지금 화면에서 바로 보여 줄 안내.
export function showToast(message: string) {
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: message }));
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
  // 같은 문구를 다시 띄워도 3초가 새로 시작되게 횟수를 같이 둔다.
  const [toast, setToast] = useState({ message: "", seq: 0 });
  const show = (message: string) => setToast((t) => ({ message, seq: t.seq + 1 }));

  useEffect(() => {
    const next = takeToast();
    if (next) show(next);
  }, [pathname]);

  useEffect(() => {
    const onToast = (e: Event) => show((e as CustomEvent<string>).detail);
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  useEffect(() => {
    if (!toast.message) return;
    const hide = setTimeout(() => setToast((t) => ({ ...t, message: "" })), TOAST_MS);
    return () => clearTimeout(hide);
  }, [toast.seq, toast.message]);

  if (!toast.message) return null;
  return (
    <BodyPortal>
      <p key={toast.seq} role="status" className="fade-in-only pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-sm rounded-2xl bg-foreground px-4 py-3 text-center text-sm font-medium text-background shadow-lg">
        {toast.message}
      </p>
    </BodyPortal>
  );
}
