"use client";

import { useEffect } from "react";

const APP_NAME = "매트노트";
const TITLE_REAPPLY_MS = 300;

export function PageShell({ title, children }: { title: string; children: React.ReactNode }) {
  // 브라우저 탭·방문 기록·화면 읽기 프로그램이 지금 화면을 알 수 있게 제목을 바꾼다 (예: "배우기 · 매트노트").
  // Next.js가 화면을 그린 직후 기본 제목("매트노트")을 한 번 다시 넣으므로, 그 뒤에 한 번 더 적용한다.
  useEffect(() => {
    const full = title === APP_NAME ? APP_NAME : `${title} · ${APP_NAME}`;
    document.title = full;
    const again = setTimeout(() => { document.title = full; }, TITLE_REAPPLY_MS);
    return () => clearTimeout(again);
  }, [title]);

  return (
    <section className="mx-auto max-w-md px-4 pt-6">
      <h1 className="mb-4 text-xl font-bold">{title}</h1>
      {children}
    </section>
  );
}
