"use client";

import { usePathname, useRouter } from "next/navigation";
import { TAB_ROOTS, canGoBackInApp, parentOf } from "@/lib/navHistory";

// 아이폰 홈 화면 앱에는 브라우저 뒤로 버튼이 없어서, 탭 화면이 아닌 곳에는 제목 위에 뒤로 버튼을 둔다.
export function BackButton() {
  const path = usePathname().replace(/(.)\/$/, "$1");
  const router = useRouter();
  if (TAB_ROOTS.includes(path)) return null;
  const goBack = () => (canGoBackInApp() ? router.back() : router.push(parentOf(path + "/")));
  return (
    <button type="button" onClick={goBack} aria-label="뒤로 가기" className="-ml-2 -mt-3 mb-1 flex min-h-11 items-center gap-1 px-2 text-sm text-muted-foreground active:opacity-60">
      <span aria-hidden className="text-lg leading-none">‹</span> 뒤로
    </button>
  );
}
