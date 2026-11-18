"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChartColumn, House, NotebookPen } from "lucide-react";
import { cn } from "@/lib/utils";

// 자주 가는 4곳만 아래에 둔다 (예전 6칸은 칸이 좁아 누르기 어려웠다). 나머지(대회·도장·설정)는 위쪽 ☰ 메뉴에 있다.
const TABS = [
  { href: "/", label: "홈", Icon: House },
  { href: "/records/", label: "기록", Icon: NotebookPen },
  { href: "/learn/", label: "배우기", Icon: BookOpen },
  { href: "/insights/", label: "인사이트", Icon: ChartColumn },
];

const trimSlash = (path: string) => path.replace(/\/$/, "");

function isActive(pathname: string, href: string) {
  const base = trimSlash(href);
  return base === "" ? pathname === "" : pathname === base || pathname.startsWith(`${base}/`);
}

export function BottomTabs() {
  const pathname = trimSlash(usePathname());
  return (
    // 화면 맨 끝에 붙지 않게 아래 여백을 최소 8px 둔다 (아이폰 홈 막대가 있으면 그 높이만큼).
    <nav aria-label="주요 메뉴" className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[max(env(safe-area-inset-bottom),0.5rem)]">
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {TABS.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[13px] active:opacity-60", active ? "font-semibold text-foreground" : "text-muted-foreground")}>
                {/* 지금 있는 탭은 아이콘 뒤에 둥근 배경을 깔아 한눈에 보이게 한다 */}
                <span className={cn("flex h-8 w-14 items-center justify-center rounded-full", active && "bg-muted")}>
                  <Icon aria-hidden className="size-6" strokeWidth={active ? 2.4 : 1.8} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
