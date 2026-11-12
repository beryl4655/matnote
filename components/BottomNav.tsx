"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "홈" },
  { href: "/records/", label: "기록" },
  { href: "/record/", label: "+ 작성" },
  { href: "/insights/", label: "인사이트" },
  { href: "/dojos/", label: "도장" },
  { href: "/settings/", label: "설정" },
];

const trimSlash = (path: string) => path.replace(/\/$/, "");

export function BottomNav() {
  const pathname = trimSlash(usePathname());
  // "/record"가 "/records"까지 켜지지 않도록 경로 단위로 비교한다.
  const isActive = (href: string) => {
    const base = trimSlash(href);
    return base === "" ? pathname === "" : pathname === base || pathname.startsWith(`${base}/`);
  };

  return (
    <nav className="fixed inset-x-0 bottom-0 border-t bg-background pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {NAV_ITEMS.map((item) => (
          <li key={item.href} className="flex-1">
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "flex min-h-14 items-center justify-center text-sm",
                isActive(item.href) ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
