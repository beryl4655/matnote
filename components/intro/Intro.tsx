"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BodyPortal } from "@/components/BodyPortal";

const HERO_WIDTH = 960;
const HERO_HEIGHT = 640;
const SWIPE_MIN_PX = 50;

const FEATURES = [
  { icon: "📚", title: "기술 교본", desc: `흩어진 기술 정보를 ${TECHNIQUE_INDEX.length}개 교본으로, 단계별 설명과 그림까지.` },
  { icon: "🏆", title: "국내 대회", desc: "대회 일정·접수 마감·공식 페이지를 한곳에서." },
  { icon: "📝", title: "1분 기록", desc: "배운 것, 막힌 장면, 다음에 해 볼 것을 짧게 남겨요." },
  { icon: "🔁", title: "다시 보기", desc: "지난주 배운 기술을 내 메모·영상 링크와 함께 다시 보여 줘요." },
];

const PROMISES = ["회원가입·로그인이 없어요.", "기록은 이 폰 안에만 저장돼요.", "광고와 방문 분석 도구가 없어요.", "인터넷이 없어도 쓸 수 있어요."];

function Welcome() {
  return (
    <div className="text-center">
      <Image src="/positions/standing.webp" alt="주짓수 두 사람이 서서 깃을 잡고 겨루는 그림" width={HERO_WIDTH} height={HERO_HEIGHT} priority
        className="mx-auto mb-6 h-auto w-full max-w-sm rounded-2xl bg-white" />
      <h1 className="text-3xl font-bold">매트노트</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted-foreground">주짓수 기술·대회·내 기록을 한 곳에,<br />잊지 않게 다시 보는 노트</p>
    </div>
  );
}

function Features() {
  return (
    <div>
      <h2 className="mb-5 text-2xl font-bold">이런 걸 할 수 있어요</h2>
      <ul className="space-y-4">
        {FEATURES.map((f) => (
          <li key={f.title} className="flex items-start gap-4">
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-2xl">{f.icon}</span>
            <span>
              <span className="block font-semibold">{f.title}</span>
              <span className="block text-sm leading-relaxed text-muted-foreground">{f.desc}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Privacy() {
  return (
    <div>
      <span aria-hidden className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-3xl">🔒</span>
      <h2 className="mb-2 text-2xl font-bold">내 기록은 내 폰에만</h2>
      <p className="mb-5 leading-relaxed text-muted-foreground">매트노트는 개인정보를 모으지 않아요.</p>
      <ul className="space-y-3">
        {PROMISES.map((p) => (
          <li key={p} className="flex items-center gap-3">
            <span aria-hidden className="font-bold text-emerald-700 dark:text-emerald-400">✓</span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Dots({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex justify-center gap-2" aria-label={`${total}단계 중 ${step + 1}단계`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn("h-2 rounded-full transition-all", i === step ? "w-6 bg-foreground" : "w-2 bg-muted-foreground/30")} />
      ))}
    </div>
  );
}

// 처음 연 사람에게 앱을 소개하는 전체 화면. 옆으로 밀거나 "다음"으로 넘기고, 마지막 단계(final)에서 시작한다.
export function Intro({ final }: { final: React.ReactNode }) {
  const slides = [<Welcome key="welcome" />, <Features key="features" />, <Privacy key="privacy" />, final];
  const last = slides.length - 1;
  const [step, setStep] = useState(0);
  const touchX = useRef<number | null>(null);
  const go = (next: number) => setStep(Math.max(0, Math.min(last, next)));

  function onTouchEnd(e: React.TouchEvent) {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) >= SWIPE_MIN_PX) go(step + (dx < 0 ? 1 : -1));
  }

  return (
    <BodyPortal>
    <div role="dialog" aria-modal="true" aria-label="매트노트 소개" data-screen
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }} onTouchEnd={onTouchEnd}>
      <div className="mx-auto flex h-14 w-full max-w-md items-center justify-between px-2">
        {step > 0 ? <Button variant="ghost" onClick={() => go(step - 1)}>‹ 이전</Button> : <span />}
        {step < last && <Button variant="ghost" className="text-muted-foreground" onClick={() => go(last)}>건너뛰기</Button>}
      </div>
      <div key={step} className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-4 motion-safe:duration-300">
        {slides[step]}
      </div>
      <div className="mx-auto w-full max-w-md space-y-4 px-6 pb-6">
        <Dots step={step} total={slides.length} />
        {step < last && <Button size="lg" className="w-full" onClick={() => go(step + 1)}>다음</Button>}
      </div>
    </div>
    </BodyPortal>
  );
}

// 마지막 단계의 제목·안내 (벨트 고르기 또는 홈으로).
export function IntroFinal({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div>
      <span aria-hidden className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-3xl">🥋</span>
      <h2 className="mb-2 text-2xl font-bold">{title}</h2>
      <p className="mb-5 leading-relaxed text-muted-foreground">{desc}</p>
      {children}
    </div>
  );
}
