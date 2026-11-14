"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BELTS, MAX_STRIPES } from "@/lib/constants";
import { saveProfile } from "@/lib/backup";
import { BELT_LABELS } from "@/lib/record";
import { SELECT_CLASS } from "@/components/record/SparringFields";
import { Button } from "@/components/ui/button";

const profileSchema = z.object({ belt: z.enum(BELTS), stripes: z.number().int().min(0).max(MAX_STRIPES) });
type ProfileInput = z.infer<typeof profileSchema>;
const STRIPE_OPTIONS = Array.from({ length: MAX_STRIPES + 1 }, (_, i) => i);
const SAVED_MESSAGE_MS = 2000;

// F-01: 벨트·그랄만 받는다. 이름·이메일 등은 입력란 자체가 없다.
// stacked: 인트로처럼 버튼을 아래에 크게 두는 배치 (설정 화면은 한 줄 배치).
export function ProfileForm({ initial, submitLabel = "저장", stacked = false }: { initial?: ProfileInput; submitLabel?: string; stacked?: boolean }) {
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: initial ?? { belt: "white", stripes: 0 },
  });

  async function onSubmit({ belt, stripes }: ProfileInput) {
    await saveProfile(belt, stripes);
    setSaved(true);
    setTimeout(() => setSaved(false), SAVED_MESSAGE_MS);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={stacked ? "grid grid-cols-2 gap-2" : "grid grid-cols-[1fr_1fr_auto] items-end gap-2"}>
      <label className="space-y-1 text-sm">
        <span className="font-medium">벨트</span>
        <select className={SELECT_CLASS} {...register("belt")}>
          {BELTS.map((b) => <option key={b} value={b}>{BELT_LABELS[b]}</option>)}
        </select>
      </label>
      <label className="space-y-1 text-sm">
        <span className="font-medium">그랄</span>
        <select className={SELECT_CLASS} {...register("stripes", { valueAsNumber: true })}>
          {STRIPE_OPTIONS.map((n) => <option key={n} value={n}>{n}개</option>)}
        </select>
      </label>
      <Button type="submit" size={stacked ? "lg" : "default"} className={stacked ? "col-span-2 mt-4" : undefined} disabled={isSubmitting}>{saved ? "저장됨" : submitLabel}</Button>
    </form>
  );
}
