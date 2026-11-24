"use client";

import { useEffect, useState } from "react";
import { SPLASH_SEEN_KEY } from "@/lib/theme";
import { cn, isMainReady } from "@/lib/utils";

const SHOW_MS = 1400;
const FADE_MS = 250; // 로고 화면이 걷히며 홈이 드러나는 시간
const MAX_WAIT_MS = 4000; // 첫 화면 준비가 늦어도 이 시간 뒤엔 넘어간다
const POLL_MS = 50;

// 로고 화면이 걷힐 때 홈이 이미 다 그려져 있어야 한다 — 홈 본문과 화면 감싸개(app/template.tsx)까지.
// 반쯤 그려진 홈이나 빈 하얀 화면이 드러나면 번쩍여 보인다.
const homePainted = () => isMainReady() && !document.querySelector(".page-wait:not(.page-shown):not(.page-instant)");

type Phase = "show" | "fading" | "gone";

// 앱 진입 화면: 앱을 열 때 로고·이름을 잠깐(2초 미만) 보여 주고 저절로 홈으로 넘어간다. 화면을 누르면 바로 넘어간다.
// 로고는 하얀 화면에서 짧게 나타나고(0.2초), 다 그려진 홈 위에서 부드럽게 걷힌다 — 장면이 툭 바뀌지 않게.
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
    // 스크립트가 살아 있으니 CSS 안전장치(5초에 툭 사라짐) 대신 여기서 걷는다.
    document.getElementById("splash")?.style.setProperty("animation", "none");
    const start = Date.now();
    const timer = setInterval(() => {
      const waited = Date.now() - start;
      if ((waited >= SHOW_MS && homePainted()) || waited >= MAX_WAIT_MS) {
        clearInterval(timer);
        setPhase((p) => (p === "show" ? "fading" : p));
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
    <div id="splash" aria-hidden onClick={() => setPhase((p) => (p === "show" ? "fading" : p))}
      className={cn("fixed inset-0 z-[60] flex flex-col items-center justify-center bg-background text-foreground transition-opacity duration-[250ms] ease-out", phase === "fading" && "pointer-events-none opacity-0")}>
      {/* 로고: 띠에 단 표시 (앱 아이콘과 같은 모양). 배경은 앱 테마 색 — 진입 화면이 걷힐 때 검정↔흰색으로 화면 전체가 번쩍이지 않게 */}
      {/* 로고 글자는 배경보다 빨리 지운다 — 함께 지우면 드러나는 홈 위에 로고가 반투명하게 겹쳐 보인다 */}
      {/* 나타나기(애니메이션)와 사라지기(전환)를 다른 요소에 둔다 — 한 요소에 두면 애니메이션이 투명도를 붙잡아 사라지지 않는다 */}
      <div className={cn("transition-opacity duration-150", phase === "fading" && "opacity-0")}>
      <div className="flex flex-col items-center motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
        <svg viewBox="0 0 320 48" className="w-44" role="presentation">
          <rect width="320" height="48" rx="6" className="fill-foreground" />
          <rect x="204" width="56" height="48" className="fill-background" />
        </svg>
        <p className="mt-8 text-4xl font-bold tracking-tight">매트노트</p>
        <p className="mt-3 text-base text-muted-foreground">기술·대회·기록을 한곳에</p>
      </div>
      </div>
    </div>
  );
}
