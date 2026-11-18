"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { noteScreenVisit } from "@/lib/navHistory";

// 자주 가는 4곳은 아래 탭바에도 있고, ☰ 메뉴에는 전체를 둔다 (탭바와 같은 순서).
const MENU_ITEMS = [
  { href: "/", label: "홈" },
  { href: "/records/", label: "기록" },
  { href: "/learn/", label: "배우기" },
  { href: "/insights/", label: "인사이트" },
  { href: "/competitions/", label: "대회 일정" },
  { href: "/dojos/", label: "도장 찾기" },
  { href: "/community/", label: "커뮤니티" },
  { href: "/search/", label: "검색" },
  { href: "/settings/", label: "설정" },
];

const trimSlash = (path: string) => path.replace(/\/$/, "");

// "/record"가 "/records"까지 켜지지 않도록 경로 단위로 비교한다.
function isActive(pathname: string, href: string) {
  const base = trimSlash(href);
  return base === "" ? pathname === "" : pathname === base || pathname.startsWith(`${base}/`);
}

// 메뉴가 닫히는 시간 (globals.css의 menu-slide-out과 같게)
const MENU_CLOSE_MS = 200;
// 화면 이동이 멈춰도(신호 없음 등) 메뉴가 계속 떠 있지 않게 하는 최대 대기
const NAV_WAIT_MAX_MS = 1500;

function MenuPanel({ pathname, closing, onClose, onNavigate }: { pathname: string; closing: boolean; onClose: () => void; onNavigate: (href: string) => void }) {
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="메뉴">
      <button type="button" aria-label="메뉴 닫기" className={cn("absolute inset-0 bg-black/40 dark:bg-black/70", closing ? "fade-out-only" : "fade-in-only")} onClick={onClose} />
      <nav className={cn(closing ? "menu-slide-out" : "menu-slide", "absolute inset-y-0 left-0 w-72 max-w-[80%] border-r bg-background pt-[env(safe-area-inset-top)] shadow-xl dark:bg-card")}>
        <p className="px-5 py-4 text-lg font-bold">매트노트</p>
        <ul>
          {MENU_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => onNavigate(item.href)}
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
  const [closing, setClosing] = useState(false);
  const [waitingFor, setWaitingFor] = useState<string | null>(null);

  // 메뉴를 바로 없애면 새 화면이 준비되기 전의 빈 화면이 잠깐 보인다.
  // 그래서 새 화면으로 바뀐 뒤에 메뉴를 왼쪽으로 밀어 닫는다.
  const close = useCallback(() => {
    setWaitingFor(null);
    setClosing(true);
  }, []);

  useEffect(() => {
    if (!closing) return;
    const done = setTimeout(() => { setOpen(false); setClosing(false); }, MENU_CLOSE_MS);
    return () => clearTimeout(done);
  }, [closing]);

  // 주소가 바뀐 것만으로는 부족하다: 홈·인사이트처럼 저장소를 읽는 동안 비어 있는 화면이 있어서,
  // 새 화면에 내용이 실제로 그려진 뒤(빈 화면·"불러오는 중"이 아닐 때) 닫는다.
  useEffect(() => {
    if (waitingFor === null) return;
    const giveUp = setTimeout(close, NAV_WAIT_MAX_MS);
    if (pathname !== trimSlash(waitingFor)) return () => clearTimeout(giveUp);
    let frame = 0;
    const check = () => {
      const main = document.querySelector("main");
      const ready = !!main?.textContent?.trim() && !main.querySelector(".loading-delayed");
      if (ready) close(); else frame = requestAnimationFrame(check);
    };
    frame = requestAnimationFrame(check);
    return () => { clearTimeout(giveUp); cancelAnimationFrame(frame); };
  }, [pathname, waitingFor, close]);

  useEffect(noteScreenVisit, [pathname]); // 뒤로 버튼이 앱 안 기록이 있는지 알 수 있게

  const navigate = (href: string) => (pathname === trimSlash(href) ? close() : setWaitingFor(href));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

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
        <Link href="/" className="flex min-h-11 shrink-0 items-center whitespace-nowrap px-1 text-base font-bold">매트노트</Link>
        {/* 기록 작성 화면에서는 같은 곳으로 가는 버튼이라 숨기되, 제목이 가운데 있도록 자리는 둔다 */}
        {pathname === "/record"
          ? <span aria-hidden className="w-[92px]" />
          : <Link href="/record/" className="flex h-11 w-[92px] items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">+ 작성</Link>}
      </div>
      {open && <MenuPanel pathname={pathname} closing={closing} onClose={close} onNavigate={navigate} />}
    </header>
  );
}
