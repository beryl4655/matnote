"use client";

import { MAX_WEEKLY_GOAL } from "@/lib/constants";
import { localIsoDate } from "@/lib/date";
import { type Goals, saveGoals } from "@/lib/settings";
import { SELECT_CLASS } from "@/components/record/SparringFields";
import { Input } from "@/components/ui/input";

const GOAL_OPTIONS = Array.from({ length: MAX_WEEKLY_GOAL }, (_, i) => i + 1);

// 승급일·주간 목표는 바꾸는 즉시 그 항목만 저장한다 (둘 다 비워 둘 수 있다).
// 입력칸은 저장된 값을 그대로 보여 주므로, 백업 복원 뒤에도 화면과 저장값이 어긋나지 않는다.
export function GoalForm({ value }: { value: Goals }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="space-y-1 text-sm">
        <span className="font-medium">마지막 승급일</span>
        <Input type="date" max={localIsoDate()} value={value.promotedAt ?? ""}
          onChange={(e) => saveGoals({ promotedAt: e.target.value || undefined })} />
      </label>
      <label className="space-y-1 text-sm">
        <span className="font-medium">주간 목표</span>
        <select className={SELECT_CLASS} value={value.weeklyGoal ?? ""}
          onChange={(e) => saveGoals({ weeklyGoal: Number(e.target.value) || undefined })}>
          <option value="">정하지 않음</option>
          {GOAL_OPTIONS.map((n) => <option key={n} value={n}>주 {n}회</option>)}
        </select>
      </label>
    </div>
  );
}
