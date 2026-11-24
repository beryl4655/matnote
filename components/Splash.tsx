"use client";

import { useEffect, useState } from "react";
import { SPLASH_SEEN_KEY } from "@/lib/theme";
import { cn, isMainReady } from "@/lib/utils";
import { SplashMark } from "@/components/SplashMark";

const SHOW_MS = 1400;
const LOGO_OUT_MS = 120; // 로고가 먼저 사라지는 시간
const FADE_MS = 250; // 그다음 배경이 걷히며 홈이 드러나는 시간
const MAX_WAIT_MS = 4000; // 첫 화면 준비가 늦어도 이 시간 뒤엔 넘어간다
const POLL_MS = 50;

// 로고 화면이 걷힐 때 홈이 이미 다 그려져 있어야 한다 — 홈 본문과 화면 감싸개(app/template.tsx)까지.
// 반쯤 그려진 홈이나 빈 하얀 화면이 드러나면 번쩍여 보인다.
const homePainted = () => isMainReady() && !document.querySelector(".page-wait:not(.page-shown):not(.page-instant)");

// 로고와 배경을 동시에 지우면 걷히는 중인 배경 너머로 홈이 비쳐, 반투명 로고가 홈 글자 위에 겹쳐 보인다.
// 그래서 로고를 다 지운 뒤에 배경을 걷는다.
type Phase = "show" | "logoOut" | "fading" | "gone";

// 앱 진입 화면: 앱을 열 때 로고·이름을 잠깐(2초 미만) 보여 주고 저절로 홈으로 넘어간다. 화면을 누르면 바로 넘어간다.
// 아이폰 시작 이미지와 같은 모습으로 이어지다가, 다 그려진 홈 위에서 부드럽게 걷힌다 — 장면이 툭 바뀌지 않게.
// 글은 이름과 한 줄(15자 이내)만, 소리·권한 요청 없음.
// 한 번 실행(탭) 동안 한 번만 보인다. 이미 본 경우 <head>의 스크립트가 처음부터 숨겨 깜빡이지 않는다.
export function Splash() {
  const [phase, setPhase] = useState<Phase>("show");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // 저장소를 못 쓰면 매번 보여 준다.
    }
    if (seen) {
      setPhase("gone");
      return;
    }
    // 스크립트가 늦게 떠서 CSS 안전장치(5초)가 이미 숨겼다면 그대로 끝낸다 — 안전장치를 끄면 숨김이 풀려 다시 보인다.
    const el = document.getElementById("splash");
    if (!el || getComputedStyle(el).visibility === "hidden") {
      setPhase("gone");
      return;
    }
    // 스크립트가 살아 있으니 CSS 안전장치(5초에 툭 사라짐) 대신 여기서 걷는다.
    el.style.setProperty("animation", "none");
    const timer = setInterval(() => {
      // 페이지를 연 순간부터 잰다 — 스크립트가 늦게 떠도 전체 노출이 MAX_WAIT_MS를 넘지 않게.
      const waited = performance.now();
      if ((waited >= SHOW_MS && homePainted()) || waited >= MAX_WAIT_MS) {
        clearInterval(timer);
        setPhase((p) => (p === "show" ? "logoOut" : p));
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (phase !== "logoOut" && phase !== "fading") return;
    const next = setTimeout(() => setPhase(phase === "logoOut" ? "fading" : "gone"), phase === "logoOut" ? LOGO_OUT_MS : FADE_MS);
    return () => clearTimeout(next);
  }, [phase]);

  if (phase === "gone") return null;
  return (
    <div id="splash" aria-hidden onClick={() => setPhase((p) => (p === "show" ? "logoOut" : p))}
      className={cn("fixed inset-0 z-[60] flex items-center justify-center bg-background text-foreground transition-opacity duration-[250ms] ease-out", phase === "fading" && "pointer-events-none opacity-0")}>
      {/* 로고와 글자는 글꼴 없이 그려지는 그림(SplashMark)이라, 아이폰이 앱을 열 때 먼저 띄우는 시작 이미지(public/startup/)와 픽셀까지 같다.
          그래서 나타나기 효과 없이 처음부터 그대로 둔다 — 시작 이미지에서 이 화면으로 바뀌는 순간이 보이지 않게.
          --splash-shift: 홈 화면 앱에선 화면이 상태 표시줄 아래에서 시작해, 화면 전체 기준인 시작 이미지와 같은 자리에 오도록 그 절반만큼 올린다 (<head> 스크립트가 계산). */}
      <div className={cn("transition-opacity duration-[120ms] ease-out", phase !== "show" && "opacity-0")} style={{ transform: "translateY(calc(-1 * var(--splash-shift, 0px)))" }}>
        <SplashMark />
      </div>
    </div>
  );
}
