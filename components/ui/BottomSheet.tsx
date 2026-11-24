"use client";

import { useEffect, useRef } from "react";
import { HASH_WRITE_EVENT } from "@/lib/hashState";

const SHEET_STATE_KEY = "matnoteSheet";

// 시트를 연 채 새로고침하거나, 시트를 닫은 뒤 앞으로 가기로 그 칸에 다시 들어오면 시트는 닫혀 있고 쌓은 칸만 남는다.
// 그러면 뒤로 가기 한 번이 같은 화면에서 헛돌므로, 열린 시트가 없는데 그 칸에 있으면 한 칸 물러나 걷어 낸다.
// (표식만 지우는 replaceState로는 같은 주소 칸 두 개가 남아 헛도는 한 번이 그대로라 back을 쓴다.
//  시트 안 이동은 replace라 그 칸 앞에 다른 화면이 쌓이지 않으므로, 물러나도 갈 수 없게 되는 화면은 없다.)
let staleGuardInstalled = false;
function dropStaleSheetStep() {
  if (window.history.state?.[SHEET_STATE_KEY] && !document.querySelector("dialog.sheet[open]")) window.history.back();
}
function installStaleSheetGuard() {
  if (staleGuardInstalled) return;
  staleGuardInstalled = true;
  window.addEventListener("popstate", dropStaleSheetStep);
  dropStaleSheetStep();
}

// 뒤로 가기(안드로이드 제스처·브라우저 버튼)가 화면을 떠나지 않고 시트만 닫게, 열 때 같은 주소로 한 칸 쌓는다.
// 다른 방법(바깥 누르기·Esc·닫기)으로 닫으면 쌓은 칸을 되돌린다. 시트 안 링크는 replace로 이동해 이 칸을 덮어쓴다.
// 시트를 연 동안 바뀐 화면 상태(# 필터)는 되돌아간 칸에도 옮겨 적는다.
function useBackToClose(open: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    let latest = window.location.href;
    let popped = false;
    const track = () => { latest = window.location.href; };
    const carryOver = () => { if (window.location.href !== latest) window.history.replaceState(window.history.state, "", latest); };
    const onPop = () => { popped = true; carryOver(); onCloseRef.current(); };
    window.history.pushState({ ...window.history.state, [SHEET_STATE_KEY]: true }, "");
    window.addEventListener("popstate", onPop);
    window.addEventListener(HASH_WRITE_EVENT, track);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener(HASH_WRITE_EVENT, track);
      if (popped || !window.history.state?.[SHEET_STATE_KEY]) return;
      window.addEventListener("popstate", carryOver, { once: true });
      window.history.back();
    };
  }, [open]);
}

// 아래에서 올라오는 시트. 브라우저 기본 <dialog>라 바깥 누르기·Esc·포커스 가두기가 그대로 된다.
// 열릴 때 첫 버튼에 포커스 테두리가 생기지 않게, 안쪽 제목에 tabIndex={-1} autoFocus 를 달아 쓴다.
export function BottomSheet({ open, onClose, label, children }: { open: boolean; onClose: () => void; label?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  // 시트가 칸을 쌓기 전에 먼저 살펴야, 처음부터 열린 시트가 방금 쌓은 칸을 걷어 내지 않는다.
  useEffect(installStaleSheetGuard, []);
  useBackToClose(open, onClose);
  useEffect(() => {
    const dialog = ref.current;
    if (open && dialog && !dialog.open) dialog.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} aria-label={label}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="sheet mx-auto mb-0 mt-auto max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-background p-0 text-foreground backdrop:bg-black/40">
      {open && (
        <div className="px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
          <div aria-hidden className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-muted-foreground/30" />
          {children}
        </div>
      )}
    </dialog>
  );
}
