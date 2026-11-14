"use client";

import Link from "next/link";
import { Intro, IntroFinal } from "@/components/intro/Intro";
import { Button } from "@/components/ui/button";

// 설정 > "앱 소개 다시 보기". 마지막 단계에서 홈으로 돌아간다.
export default function IntroPage() {
  return (
    <Intro
      final={
        <IntroFinal title="이제 매트에서 만나요" desc="오늘 수련을 기록하고, 궁금한 기술을 찾아보세요.">
          <Button asChild size="lg" className="w-full"><Link href="/">홈으로</Link></Button>
        </IntroFinal>
      }
    />
  );
}
