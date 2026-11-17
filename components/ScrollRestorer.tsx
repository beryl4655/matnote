"use client";

import { useEffect } from "react";

const KEY_PREFIX = "matnote.scroll:";
const RESTORE_TIMEOUT_MS = 2000;

// 같은 화면의 다른 위치(#comp-024, #comp-025)가 섞이지 않게 # 뒤까지 구분한다
const keyOf = () => KEY_PREFIX + window.location.pathname + window.location.search + window.location.hash;

// 뒤로 가기로 돌아오면 보던 위치를 되살린다.
// 목록(기술 사전·기록 등)은 폰 저장소에서 데이터를 읽은 뒤에 길어져서, 브라우저 기본 복원은 짧은 화면 기준으로 위쪽에 멈춘다.
// 그래서 화면이 충분히 길어질 때까지 잠깐 기다렸다가 맞춘다. 사용자가 그 사이 직접 움직이면 바로 멈춘다.
export function ScrollRestorer() {
  useEffect(() => {
    let frame = 0;
    let pending: { key: string; y: number } | null = null;
    let cancelRestore = () => {};

    // 스크롤한 그 순간의 주소·위치를 잡아 둔다 (저장 직전에 화면이 바뀌어도 이전 화면 위치가 새 화면에 섞이지 않게)
    const save = () => {
      pending = { key: keyOf(), y: Math.round(window.scrollY) };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!pending) return;
        try { sessionStorage.setItem(pending.key, String(pending.y)); } catch {}
        pending = null;
      });
    };

    const restore = () => {
      cancelRestore();
      let target = 0;
      try { target = Number(sessionStorage.getItem(keyOf())) || 0; } catch {}
      if (!target) return;
      const started = performance.now();
      let raf = 0;
      const USER_INPUT = ["touchstart", "wheel", "keydown", "mousedown"] as const;
      const stop = () => { cancelAnimationFrame(raf); USER_INPUT.forEach((e) => window.removeEventListener(e, stop)); };
      cancelRestore = stop;
      USER_INPUT.forEach((e) => window.addEventListener(e, stop, { passive: true }));
      // 화면이 바뀌는 순간 Next.js도 스크롤을 한 번 맞추므로, 정해진 시간 동안 위치를 지켜 준다.
      const tick = () => {
        const reachable = document.documentElement.scrollHeight - window.innerHeight >= target;
        if (reachable && Math.abs(window.scrollY - target) > 1) window.scrollTo(0, target);
        if (performance.now() - started > RESTORE_TIMEOUT_MS) return stop();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", save, { passive: true });
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("scroll", save);
      window.removeEventListener("popstate", restore);
      cancelAnimationFrame(frame);
      cancelRestore();
    };
  }, []);

  return null;
}
