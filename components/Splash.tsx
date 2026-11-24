"use client";

import { useEffect, useState } from "react";
import { SPLASH_SEEN_KEY } from "@/lib/theme";
import { cn, isMainReady } from "@/lib/utils";

const FADE_MS = 250; // 다 그려진 홈이 하얀 화면에서 떠오르는 시간
const MAX_WAIT_MS = 4000; // 첫 화면 준비가 늦어도 이 시간 뒤엔 보여 준다
const POLL_MS = 50;

// 앱을 열 때: 아이폰이 띄우는 하얀 화면에 이어 같은 색 빈 화면으로 가려 두었다가, 홈이 다 그려지면 한 번에 부드럽게 드러낸다.
// 로고 화면을 두면 하얀 화면 → 로고 → 홈으로 장면이 두 번 툭툭 바뀌어 번쩍여 보였다 (애플 권장도 "로고 대신 첫 화면이 자연스럽게").
// 홈 본문과 화면 감싸개(app/template.tsx)까지 다 보이는 상태일 때만 드러낸다 — 반쯤 그려진 홈이 보이지 않게.
const homePainted = () => isMainReady() && !document.querySelector(".page-wait:not(.page-shown):not(.page-instant)");

type Phase = "cover" | "fading" | "gone";

// 한 번 실행(탭) 동안 한 번만. 이미 본 경우 <head>의 스크립트가 처음부터 숨긴다.
export function Splash() {
  const [phase, setPhase] = useState<Phase>("cover");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // 저장소를 못 쓰면 매번 가린다.
    }
    if (seen) {
      setPhase("gone");
      return;
    }
    // 스크립트가 살아 있으니 CSS 안전장치(5초에 툭 사라짐) 대신 여기서 걷는다.
    document.getElementById("splash")?.style.setProperty("animation", "none");
    const start = Date.now();
    const timer = setInterval(() => {
      if (homePainted() || Date.now() - start >= MAX_WAIT_MS) {
        clearInterval(timer);
        setPhase("fading");
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (phase !== "fading") return;
    const done = setTimeout(() => setPhase("gone"), FADE_MS);
    return () => clearTimeout(done);
  }, [phase]);

  if (phase === "gone") return null;
  return (
    <div id="splash" aria-hidden
      className={cn("fixed inset-0 z-[60] bg-background transition-opacity duration-[250ms] ease-out", phase === "fading" && "pointer-events-none opacity-0")} />
  );
}
