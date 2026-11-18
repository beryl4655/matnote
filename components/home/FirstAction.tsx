import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const HERO_WIDTH = 960;
const HERO_HEIGHT = 640;

// 처음 온 사람의 홈: 기능 소개 대신 지금 할 일 하나(첫 수련 기록)만 크게 보여 준다.
export function FirstAction() {
  return (
    <section className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-md flex-col justify-center px-5 py-8 text-center">
      <Image src="/positions/standing.webp" alt="" width={HERO_WIDTH} height={HERO_HEIGHT} priority className="mx-auto mb-8 h-auto w-full max-w-xs rounded-2xl bg-white" />
      <h1 className="text-[22px] font-bold leading-snug">오늘 배운 기술을 적어 두면<br />다음 주에 다시 보여 드려요</h1>
      <p className="mt-3 text-muted-foreground">배운 기술 하나만 적어도 시작이에요.</p>
      <Button asChild size="lg" className="mt-8 h-14 w-full text-base"><Link href="/record/">+ 첫 수련 기록하기</Link></Button>
      <Link href="/learn/basics/" className="mt-3 flex min-h-11 items-center justify-center text-sm text-muted-foreground underline-offset-2 hover:underline">먼저 기본기부터 둘러볼게요&nbsp;›</Link>
    </section>
  );
}
