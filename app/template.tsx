"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { isMainReady } from "@/lib/utils";

// 내용이 늦게 와도 이 시간 뒤엔 보여 준다 (그때부터 "불러오는 중…"이 보인다).
const REVEAL_MAX_MS = 1000;

// 화면을 옮길 때마다 새로 만들어지는 감싸개.
// 새 화면은 내용(기기 저장소에서 읽은 기록·목록)이 다 그려진 뒤에 서서히 나타난다.
// 빈 화면이 먼저 나타났다가 내용이 툭 붙거나, 뒤로 가기 때 스크롤이 맞춰지며 튀는 모습이 보이지 않게.
function PageReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const started = performance.now();
    let frame = 0;
    const check = () => {
      if (isMainReady() || performance.now() - started > REVEAL_MAX_MS) el.classList.add("page-shown");
      else frame = requestAnimationFrame(check);
    };
    check();
    return () => cancelAnimationFrame(frame);
  }, []);
  return <div ref={ref} className="page-wait">{children}</div>;
}

// Next.js는 같은 메뉴 안(배우기 → 기술 화면)에서는 감싸개를 다시 만들지 않으므로, 경로가 바뀌면 새로 만든다.
// ?tab= 같은 주소 뒤쪽은 같은 화면 안의 탭이라 넣지 않는다 (탭을 바꿀 때마다 화면이 다시 나타나지 않게).
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageReveal key={usePathname()}>{children}</PageReveal>;
}
