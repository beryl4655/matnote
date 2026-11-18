"use client";

import { useState } from "react";
import Link from "next/link";
import { formatMinutes, weekStart } from "@/lib/insights";
import { ReviewChips } from "@/components/learn/ReviewChips";

// 닫은 주(그 주 월요일 날짜). 이 기기 브라우저 저장소, "데이터 모두 지우기" 때 함께 지워짐.
const SEEN_KEY = "matnote.recapSeen";

export type Recap = { count: number; minutes: number; learned: string[]; hasThisWeek: boolean };

function readSeen() {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

// 월·화요일 홈: 지난주를 한 줄로 돌아보게 해 새 주를 시작할 이유를 만든다. 닫으면 그 주엔 다시 안 보인다.
export function WeeklyRecap({ recap, today }: { recap: Recap; today: string }) {
  const week = weekStart(today);
  const [seen, setSeen] = useState(readSeen);
  if (seen === week) return null;
  if (recap.count === 0 && recap.hasThisWeek) return null; // 지난주는 쉬었지만 이번 주 이미 시작함

  function close() {
    try {
      localStorage.setItem(SEEN_KEY, week);
    } catch {
      // 저장이 막힌 환경: 이번 화면에서만 닫는다
    }
    setSeen(week);
  }

  return (
    <section aria-label="지난주 수련 정리" className="mt-4 flex items-start gap-2 rounded-xl border bg-muted/50 py-3 pl-4 pr-1">
      <div className="flex-1">
        <h2 className="text-sm font-semibold">지난주 수련 정리</h2>
        {recap.count > 0 ? (
          <>
            <p className="mt-1 text-lg font-bold">{recap.count}회 · {formatMinutes(recap.minutes)}</p>
            {recap.learned.length > 0 && (
              <div className="mt-2 space-y-1.5">
                <p className="text-sm text-muted-foreground">지난주 배운 기술, 기억나는지 눌러서 다시 보세요</p>
                <ReviewChips names={recap.learned} />
              </div>
            )}
            <Link href="/insights/" className="-ml-1 mt-1 flex min-h-11 items-center px-1 text-sm font-medium">인사이트 보기&nbsp;›</Link>
          </>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">지난주는 쉬어 갔어요. 이번 주 첫 수련을 기록해 보세요.</p>
        )}
      </div>
      <button type="button" onClick={close} aria-label="지난주 정리 닫기" className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground active:bg-muted">✕</button>
    </section>
  );
}
