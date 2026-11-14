"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

// 아래 6칸 메뉴는 칸이 좁아 누르기 어려웠다. 위쪽 바 + 햄버거 메뉴로 바꿔 메뉴가 늘어도 칸이 좁아지지 않게 한다.
const MENU_ITEMS = [
  { href: "/", label: "홈" },
  { href: "/records/", label: "기록" },
  { href: "/insights/", label: "인사이트" },
  { href: "/dojos/", label: "도장 찾기" },
  { href: "/learn/", label: "배우기" },
  { href: "/competitions/", label: "대회 일정" },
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
        <button type="button" aria-label="메뉴 열기" aria-expanded={open} onClick={() => setOpen(true)} className="flex size-12 items-center justify-center rounded-full text-2xl hover:bg-muted">
          ☰
        </button>
        <Link href="/" className="flex min-h-10 items-center px-2 text-base font-bold">매트노트</Link>
        <Link href="/record/" className="flex h-10 items-center rounded-full bg-foreground px-4 text-sm font-semibold text-background">
          + 작성
        </Link>
      </div>
      {open && <MenuPanel pathname={pathname} onClose={() => setOpen(false)} />}
    </header>
  );
}
