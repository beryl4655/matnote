"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const DISMISS_KEY = "matnote.installCardDismissed";
const CHANGE_EVENT = "matnote-install-card";
type Mode = "hidden" | "ios" | "other";

// 브라우저 설치 창(안드로이드 크롬). 표준 타입에 없어 필요한 부분만 적는다.
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

function readDismissed() {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

// 이미 홈 화면 앱으로 열었거나 닫기를 눌렀으면 숨긴다. 기기 종류는 안내 문구를 고르는 데만 쓴다(전송 없음).
function readMode(): Mode {
  const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (standalone || readDismissed()) return "hidden";
  // 아이패드는 맥으로 표시되므로 터치 지원으로 구분한다.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "other";
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function dismiss() {
  try {
    localStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // 저장이 막힌 환경이면 이번 화면에서만 숨긴다.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function useInstallPrompt() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  return prompt;
}

const IOS_STEPS = ["사파리 아래쪽 공유 버튼(네모에 위쪽 화살표)을 누릅니다.", "목록에서 \"홈 화면에 추가\"를 누릅니다.", "오른쪽 위 \"추가\"를 누르면 앱처럼 열립니다."];
const OTHER_STEPS = ["브라우저 오른쪽 위 메뉴(⋮)를 누릅니다.", "\"홈 화면에 추가\" 또는 \"앱 설치\"를 누릅니다."];

export function InstallCard() {
  const mode = useSyncExternalStore(subscribe, readMode, () => "hidden" as Mode);
  const prompt = useInstallPrompt();
  if (mode === "hidden") return null;
  return (
    <section className="mb-4 rounded-xl border p-4">
      <h2 className="mb-1 font-semibold">홈 화면에 추가하세요</h2>
      <p className="mb-2 text-sm text-muted-foreground">
        앱처럼 바로 열리고, 인터넷이 없어도 쓸 수 있습니다.
        {mode === "ios" && " 아이폰 사파리는 오래 열지 않은 사이트의 저장 데이터를 지울 수 있는데, 홈 화면에 추가하면 기록이 더 안전하게 남습니다."}
      </p>
      {prompt
        ? <Button className="w-full" onClick={() => prompt.prompt()}>앱 설치하기</Button>
        : <ol className="list-decimal space-y-1 pl-5 text-sm">{(mode === "ios" ? IOS_STEPS : OTHER_STEPS).map((s) => <li key={s}>{s}</li>)}</ol>}
      <div className="mt-2 flex justify-end">
        <Button variant="ghost" size="sm" onClick={dismiss}>다음에 할게요</Button>
      </div>
    </section>
  );
}
