"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BodyPortal } from "@/components/BodyPortal";

// 짧은 안내는 화면 아래 토스트로 잠깐(최대 3초)만 보여 준다. 화면에 문구가 남아 자리를 차지하지 않게.
const TOAST_KEY = "matnote.toast";
const TOAST_EVENT = "matnote:toast";
const TOAST_MS = 3000;
const TOAST_FADE_MS = 300; // 3초 안에서 마지막 0.3초 동안 사라진다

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
  const [toast, setToast] = useState({ message: "", seq: 0, leaving: false });
  const show = (message: string) => setToast((t) => ({ message, seq: t.seq + 1, leaving: false }));

  // 화면을 옮기면 이전 화면의 안내는 바로 지운다 (다음 화면 내용을 가리지 않게). 옮기며 예약한 안내가 있으면 그걸 보여 준다.
  useEffect(() => {
    const next = takeToast();
    if (next) show(next);
    else setToast((t) => (t.message ? { ...t, message: "" } : t));
  }, [pathname]);

  useEffect(() => {
    const onToast = (e: Event) => show((e as CustomEvent<string>).detail);
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  useEffect(() => {
    if (!toast.message) return;
    const leave = setTimeout(() => setToast((t) => ({ ...t, leaving: true })), TOAST_MS - TOAST_FADE_MS);
    // 사라지는 효과가 끝나면 지운다(onAnimationEnd). 움직임 줄이기 설정 등으로 효과가 없을 때를 대비해 조금 늦게 한 번 더 지운다.
    const hide = setTimeout(() => setToast((t) => ({ ...t, message: "" })), TOAST_MS + TOAST_FADE_MS);
    return () => { clearTimeout(leave); clearTimeout(hide); };
  }, [toast.seq, toast.message]);

  if (!toast.message) return null;
  // 열린 시트(<dialog>)는 브라우저 맨 위 층에 떠서 일반 요소는 z-index로 이길 수 없다 — 시트에서 누른 ☆·캘린더 안내가 가려졌다.
  // 토스트도 popover로 맨 위 층에 올린다 (나중에 올린 것이 위). 요소가 붙는 순간 올린다 — BodyPortal은 한 박자 늦게 붙는다.
  // popover를 지원 안 하는 브라우저는 속성을 무시해 예전처럼 보인다.
  const raise = (el: HTMLParagraphElement | null) => {
    if (el && "showPopover" in el && !el.matches(":popover-open")) el.showPopover();
  };
  return (
    <BodyPortal>
      <p key={toast.seq} ref={raise} popover="manual" role="status" onAnimationEnd={() => toast.leaving && setToast((t) => ({ ...t, message: "" }))} className={`${toast.leaving ? "toast-out" : "toast-in"} pointer-events-none fixed inset-x-4 top-auto bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto my-0 w-auto max-w-sm overflow-visible border-0 rounded-2xl bg-foreground px-4 py-3 text-center text-sm font-medium text-background shadow-lg`}>
        {toast.message}
      </p>
    </BodyPortal>
  );
}
