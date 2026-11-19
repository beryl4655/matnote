"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

// 예상하지 못한 오류가 나도 영어 오류 화면 대신 다시 시도할 길을 준다. 기록은 기기에 그대로 있다.
export default function ErrorScreen({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md space-y-4 px-4 py-10 text-center">
      <p className="text-4xl" aria-hidden>🥋</p>
      <h1 className="text-xl font-bold">화면을 여는 중에 문제가 생겼어요</h1>
      <p className="text-muted-foreground">기록은 이 기기에 그대로 있어요. 다시 시도하거나 홈으로 가 보세요. 계속되면 앱을 완전히 닫았다가 다시 열어 주세요.</p>
      <Button size="lg" className="w-full" onClick={() => window.location.reload()}>다시 시도</Button>
      <Button asChild size="lg" variant="outline" className="w-full" onClick={reset}><Link href="/">홈으로</Link></Button>
    </div>
  );
}
