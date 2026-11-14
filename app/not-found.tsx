import Link from "next/link";
import { Button } from "@/components/ui/button";

// 없는 주소로 들어왔을 때 (기본 영어 안내 대신)
export default function NotFound() {
  return (
    <section className="mx-auto max-w-md px-4 pt-16 text-center">
      <h1 className="text-xl font-bold">찾는 화면이 없어요</h1>
      <p className="mt-2 text-sm text-muted-foreground">주소가 바뀌었거나 잘못 입력된 것 같아요.</p>
      <Button asChild size="lg" className="mt-6 w-full"><Link href="/">홈으로 가기</Link></Button>
    </section>
  );
}
