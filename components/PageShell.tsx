"use client";

import { useEffect } from "react";
import { BackButton } from "@/components/BackButton";

const APP_NAME = "매트노트";
const TITLE_REAPPLY_MS = 300;

// heading: 화면에 보이는 큰 제목을 따로 줄 때 (예: 홈은 오늘 날짜). 브라우저 탭 제목은 title을 쓴다.
// action: 제목 오른쪽에 둘 작은 버튼 (예: 대회 일정의 "필터").
export function PageShell({ title, heading, action, children }: { title: string; heading?: string; action?: React.ReactNode; children: React.ReactNode }) {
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
      <BackButton />
      {action
        ? <div className="mb-4 flex items-center justify-between gap-3"><h1 className="text-xl font-bold">{heading ?? title}</h1>{action}</div>
        : <h1 className="mb-4 text-xl font-bold">{heading ?? title}</h1>}
      {children}
    </section>
  );
}
