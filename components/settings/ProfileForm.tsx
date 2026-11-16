"use client";

import { useState } from "react";
import { BELTS, BELT_LABELS, MAX_STRIPES } from "@/lib/constants";
import type { Belt } from "@/lib/db";
import { saveProfile } from "@/lib/backup";
import { SELECT_CLASS } from "@/components/ui/select-class";

const STRIPE_OPTIONS = Array.from({ length: MAX_STRIPES + 1 }, (_, i) => i);
const SAVED_MESSAGE_MS = 2000;

// F-01: 벨트·그랄만 받는다. 이름·이메일 등은 입력란 자체가 없다.
// 승급일·주간 목표처럼 고르는 즉시 저장한다 (설정 화면 안에서 저장 방식이 섞이지 않게). 고를 수 있는 값은 정해진 목록뿐이다.
export function ProfileForm({ belt, stripes }: { belt: Belt; stripes: number }) {
  const [saved, setSaved] = useState(false);

  async function save(next: { belt: Belt; stripes: number }) {
    await saveProfile(next.belt, next.stripes);
    setSaved(true);
    setTimeout(() => setSaved(false), SAVED_MESSAGE_MS);
  }

  return (
    <div className="space-y-1">
      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1 text-sm">
          <span className="font-medium">벨트</span>
          <select className={SELECT_CLASS} value={belt} onChange={(e) => save({ belt: e.target.value as Belt, stripes })}>
            {BELTS.map((b) => <option key={b} value={b}>{BELT_LABELS[b]}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">그랄</span>
          <select className={SELECT_CLASS} value={stripes} onChange={(e) => save({ belt, stripes: Number(e.target.value) })}>
            {STRIPE_OPTIONS.map((n) => <option key={n} value={n}>{n}개</option>)}
          </select>
        </label>
      </div>
      <p role="status" className="min-h-5 text-sm text-emerald-700 dark:text-emerald-400">{saved ? "저장됨" : ""}</p>
    </div>
  );
}
