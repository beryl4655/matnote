"use client";

import { useEffect, useRef } from "react";

// 아래에서 올라오는 시트. 브라우저 기본 <dialog>라 바깥 누르기·Esc·포커스 가두기가 그대로 된다.
// 열릴 때 첫 버튼에 포커스 테두리가 생기지 않게, 안쪽 제목에 tabIndex={-1} autoFocus 를 달아 쓴다.
export function BottomSheet({ open, onClose, label, children }: { open: boolean; onClose: () => void; label?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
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
