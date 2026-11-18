"use client";

import Link from "next/link";
import { dismissReminderPrompt, useReminderPromptHidden } from "@/lib/reminderPrompt";

// 첫 기록을 남긴 직후, 다음 수련도 잊지 않게 알림을 제안한다 (한 번 닫거나 설정하면 다시 안 보임).
export function ReminderPrompt() {
  const hidden = useReminderPromptHidden();
  if (hidden) return null;
  return (
    <div className="mt-3 flex items-center gap-2 rounded-xl border p-2 pl-3">
      <span aria-hidden className="text-xl">🔔</span>
      <Link href="/reminders/" className="flex min-h-11 flex-1 items-center text-sm font-medium">다음 수련도 알려드릴까요?&nbsp;›</Link>
      <button type="button" aria-label="알림 제안 닫기" onClick={dismissReminderPrompt} className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground">✕</button>
    </div>
  );
}
