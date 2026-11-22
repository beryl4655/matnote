"use client";

import { useEffect, useState } from "react";
import { SPLASH_SEEN_KEY } from "@/lib/theme";
import { cn, isMainReady } from "@/lib/utils";

const SHOW_MS = 1400;
const FADE_MS = 200; // 로고 지우기, 배경 걷기 각각
const MAX_WAIT_MS = 4000; // 첫 화면 준비가 늦어도 이 시간 뒤엔 넘어간다
const POLL_MS = 100;

// leaving: 하얀 배경 위에서 로고·글자만 먼저 지운다 → revealing: 빈 배경을 걷어 홈을 드러낸다.
// 한 번에 전체를 흐리게 하면 로고가 홈 위에 반투명하게 겹쳐 보여 번쩍이는 느낌이 난다.
type Phase = "show" | "leaving" | "revealing" | "gone";

// 앱 진입 화면: 앱을 열 때 로고·이름을 잠깐(2초 미만) 보여 주고 저절로 홈으로 넘어간다. 화면을 누르면 바로 넘어간다.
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
    // 스크립트가 살아 있으니 CSS 안전장치(5초에 툭 사라짐) 대신 여기서 부드럽게 걷는다.
    document.getElementById("splash")?.style.setProperty("animation", "none");
    const start = Date.now();
    const timer = setInterval(() => {
      const waited = Date.now() - start;
      if ((waited >= SHOW_MS && isMainReady()) || waited >= MAX_WAIT_MS) {
        clearInterval(timer); // 한 번만: 계속 돌면 다 걷힌 뒤 다시 나타난다
        setPhase((p) => (p === "show" ? "leaving" : p)); // 이미 눌러서 걷었으면 그대로
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (phase !== "leaving" && phase !== "revealing") return;
    const next = setTimeout(() => setPhase(phase === "leaving" ? "revealing" : "gone"), FADE_MS);
    return () => clearTimeout(next);
  }, [phase]);

  if (phase === "gone") return null;
  return (
    <div id="splash" aria-hidden onClick={() => setPhase((p) => (p === "show" ? "leaving" : p))}
      className={cn("fixed inset-0 z-[60] flex flex-col items-center justify-center bg-background text-foreground transition-opacity duration-200", phase !== "show" && "pointer-events-none", phase === "revealing" && "opacity-0")}>
      <div className={cn("flex flex-col items-center transition-opacity duration-200", phase !== "show" && "opacity-0")}>
        {/* 로고: 띠에 단 표시 (앱 아이콘과 같은 모양). 배경은 앱 테마 색 — 진입 화면이 걷힐 때 검정↔흰색으로 화면 전체가 번쩍이지 않게 */}
        <svg viewBox="0 0 320 48" className="w-44 motion-safe:animate-[splash-belt_600ms_ease-out_both]" role="presentation">
          <rect width="320" height="48" rx="6" className="fill-foreground" />
          <rect x="204" width="56" height="48" className="fill-background" />
        </svg>
        <p className="mt-8 text-4xl font-bold tracking-tight motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 motion-safe:delay-200 motion-safe:fill-mode-both">매트노트</p>
        <p className="mt-3 text-base text-muted-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500 motion-safe:delay-300 motion-safe:fill-mode-both">기술·대회·기록을 한곳에</p>
      </div>
    </div>
  );
}
