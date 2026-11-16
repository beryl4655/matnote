"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

// 자주 가는 4곳은 아래 탭바에도 있고, ☰ 메뉴에는 전체를 둔다 (탭바와 같은 순서).
const MENU_ITEMS = [
  { href: "/", label: "홈" },
  { href: "/records/", label: "기록" },
  { href: "/learn/", label: "배우기" },
  { href: "/insights/", label: "인사이트" },
  { href: "/competitions/", label: "대회 일정" },
  { href: "/dojos/", label: "도장 찾기" },
  { href: "/search/", label: "검색" },
  { href: "/settings/", label: "설정" },
];

const trimSlash = (path: string) => path.replace(/\/$/, "");

// "/record"가 "/records"까지 켜지지 않도록 경로 단위로 비교한다.
function isActive(pathname: string, href: string) {
  const base = trimSlash(href);
  return base === "" ? pathname === "" : pathname === base || pathname.startsWith(`${base}/`);
}

function MenuPanel({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="메뉴">
      <button type="button" aria-label="메뉴 닫기" className="fade-in-only absolute inset-0 bg-black/40 dark:bg-black/70" onClick={onClose} />
      <nav className="menu-slide absolute inset-y-0 left-0 w-72 max-w-[80%] border-r bg-background pt-[env(safe-area-inset-top)] shadow-xl dark:bg-card">
        <p className="px-5 py-4 text-lg font-bold">매트노트</p>
        <ul>
          {MENU_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onClose}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={cn("flex min-h-14 items-center px-5 text-base", isActive(pathname, item.href) ? "bg-muted font-semibold" : "")}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export function TopNav() {
  const pathname = trimSlash(usePathname());
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b bg-background pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-14 max-w-md items-center justify-between px-2">
        {/* 왼쪽: 메뉴 + 통합 검색 (오른쪽 "+ 작성"과 너비를 맞춰 제목이 가운데에 오게) */}
        <div className="flex items-center">
          <button type="button" aria-label="메뉴 열기" aria-expanded={open} onClick={() => setOpen(true)} className="flex size-12 items-center justify-center rounded-full text-2xl hover:bg-muted">
            ☰
          </button>
          <Link href="/search/" aria-label="기술·대회·내 기록 검색" className="flex size-11 items-center justify-center rounded-full hover:bg-muted">
            <Search aria-hidden className="size-5" />
          </Link>
        </div>
        <Link href="/" className="flex min-h-10 items-center px-2 text-base font-bold">매트노트</Link>
        {/* 기록 작성 화면에서는 같은 곳으로 가는 버튼이라 숨기되, 제목이 가운데 있도록 자리는 둔다 */}
        {pathname === "/record"
          ? <span aria-hidden className="w-[92px]" />
          : <Link href="/record/" className="flex h-10 w-[92px] items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">+ 작성</Link>}
      </div>
      {open && <MenuPanel pathname={pathname} onClose={() => setOpen(false)} />}
    </header>
  );
}
