"use client";

import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { TAB_ROOTS, canGoBackInApp, parentOf } from "@/lib/navHistory";

// 아이폰 홈 화면 앱에는 브라우저 뒤로 버튼이 없어서, 탭 화면이 아닌 곳에는 제목 위에 뒤로 버튼을 둔다.
export function BackButton() {
  const path = usePathname().replace(/(.)\/$/, "$1");
  const router = useRouter();
  if (TAB_ROOTS.includes(path)) return null;
  const goBack = () => (canGoBackInApp() ? router.back() : router.push(parentOf(path + "/")));
  return (
    // 문장부호 "‹"는 글자보다 아래에 붙어 보여서 아이콘을 쓰고, 아이콘·글자를 가운데 정렬한다.
    <button type="button" onClick={goBack} aria-label="뒤로 가기" className="-ml-2 -mt-3 mb-1 flex min-h-11 items-center gap-0.5 rounded-full pl-1 pr-3 text-base font-medium text-foreground active:bg-muted">
      <ChevronLeft aria-hidden className="size-6" strokeWidth={2.2} />
      뒤로
    </button>
  );
}
