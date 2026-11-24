"use client";

import { useEffect, useState } from "react";
import { SPLASH_SEEN_KEY } from "@/lib/theme";
import { isMainReady } from "@/lib/utils";

const SHOW_MS = 1400;
const MAX_WAIT_MS = 4000; // 첫 화면 준비가 늦어도 이 시간 뒤엔 넘어간다
const POLL_MS = 100;

// 휴대폰 앱의 시작 화면처럼: 로고는 처음부터 그대로 서 있고(등장 효과 없음), 홈이 다 그려진 순간 바로 홈으로 바뀐다.
// 예전엔 로고가 흐릿하게 떠오르고 → 빈 하얀 화면 → 홈이 떠오르는 순서라 번쩍였고, 서서히 걷으면 로고가 홈 위에 반투명하게 겹쳤다.
// 홈 본문이 준비됐고, 화면 감싸개(app/template.tsx)도 다 보이는 상태인지. 반쯤 투명한 홈 위로 걷히면 번쩍인다.
const homePainted = () => isMainReady() && !document.querySelector(".page-wait:not(.page-shown):not(.page-instant)");

// 앱 진입 화면: 앱을 열 때 로고·이름을 잠깐(2초 미만) 보여 주고 저절로 홈으로 넘어간다. 화면을 누르면 바로 넘어간다.
// 글은 이름과 한 줄(15자 이내)만, 소리·권한 요청 없음.
// 한 번 실행(탭) 동안 한 번만 보인다. 이미 본 경우 <head>의 스크립트가 처음부터 숨겨 깜빡이지 않는다.
export function Splash() {
  const [shown, setShown] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // 저장소를 못 쓰면 매번 보여 준다.
    }
    if (seen) {
      setShown(false);
      return;
    }
    // 스크립트가 살아 있으니 CSS 안전장치(5초에 툭 사라짐) 대신 여기서 걷는다.
    document.getElementById("splash")?.style.setProperty("animation", "none");
    const start = Date.now();
    const timer = setInterval(() => {
      const waited = Date.now() - start;
      if ((waited >= SHOW_MS && homePainted()) || waited >= MAX_WAIT_MS) {
        clearInterval(timer); // 한 번만: 계속 돌면 다 걷힌 뒤 다시 나타난다
        setShown(false);
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, []);

  if (!shown) return null;
  return (
    <div id="splash" aria-hidden onClick={() => setShown(false)}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-background text-foreground">
      {/* 로고: 띠에 단 표시 (앱 아이콘과 같은 모양). 배경은 앱 테마 색 — 진입 화면이 걷힐 때 검정↔흰색으로 화면 전체가 번쩍이지 않게 */}
      <svg viewBox="0 0 320 48" className="w-44" role="presentation">
        <rect width="320" height="48" rx="6" className="fill-foreground" />
        <rect x="204" width="56" height="48" className="fill-background" />
      </svg>
      <p className="mt-8 text-4xl font-bold tracking-tight">매트노트</p>
      <p className="mt-3 text-base text-muted-foreground">기술·대회·기록을 한곳에</p>
    </div>
  );
}
