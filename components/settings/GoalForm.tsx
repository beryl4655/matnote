"use client";

import { useState } from "react";
import { MAX_WEEKLY_GOAL } from "@/lib/constants";
import { localIsoDate } from "@/lib/date";
import { type Goals, saveGoals } from "@/lib/settings";
import { SELECT_CLASS } from "@/components/ui/select-class";
import { DateBox } from "@/components/ui/date-box";

const GOAL_OPTIONS = Array.from({ length: MAX_WEEKLY_GOAL }, (_, i) => i + 1);
const MIN_YEAR = "1900";

// 컴퓨터 키보드로 연도를 한 자리씩 칠 때 "0002-…" 같은 중간 값이 저장되지 않게, 비우거나 완성된 날짜일 때만 저장한다.
function DateField({ saved, onSave }: { saved?: string; onSave: (v?: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <DateBox ariaLabel="마지막 승급일" name="promoted-at" min={`${MIN_YEAR}-01-01`} max={localIsoDate()} value={draft ?? saved ?? ""}
      onChange={(v) => {
        if (v === "" || v.slice(0, 4) >= MIN_YEAR) {
          setDraft(null);
          onSave(v || undefined);
        } else setDraft(v);
      }}
      onBlur={() => setDraft(null)} />
  );
}

// 승급일·주간 목표는 바꾸는 즉시 그 항목만 저장한다 (둘 다 비워 둘 수 있다).
// 입력칸은 저장된 값을 그대로 보여 주므로, 백업 복원 뒤에도 화면과 저장값이 어긋나지 않는다.
export function GoalForm({ value }: { value: Goals }) {
  return (
    // grid로 두면 칸 폭이 날짜 입력칸의 기본 폭(아이폰은 넓음)에 끌려가 영역 밖으로 나간다 — 일반 블록으로 쌓아 부모 폭에 고정
    <div className="space-y-3">
      <label className="block space-y-1 text-sm">
        <span className="block font-medium">마지막 승급일</span>
        <DateField saved={value.promotedAt} onSave={(promotedAt) => saveGoals({ promotedAt })} />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="block font-medium">주간 목표</span>
        <select name="weekly-goal" className={SELECT_CLASS} value={value.weeklyGoal ?? ""}
          onChange={(e) => saveGoals({ weeklyGoal: Number(e.target.value) || undefined })}>
          <option value="">정하지 않음</option>
          {GOAL_OPTIONS.map((n) => <option key={n} value={n}>주 {n}회</option>)}
        </select>
      </label>
    </div>
  );
}
