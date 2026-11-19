"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// 화면 전체를 덮는 창(앱 소개·메뉴)은 body에 바로 그린다.
// 머리글(sticky)이나 화면 전환 감싸개 안에 두면 그 층에 갇혀 아래 탭바 밑에 깔리고 버튼이 눌리지 않는다.
export function BodyPortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? createPortal(children, document.body) : null;
}
