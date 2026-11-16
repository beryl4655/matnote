"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const SHARE_TEXT = "주짓수 기술·대회·내 기록을 한 곳에. 회원가입 없이 쓰는 무료 앱이에요.";

// 무료 서비스는 입소문으로 퍼진다. 앱 주소와 소개 한 줄만 보내고, 내 기록이나 정보는 담지 않는다.
export function ShareAppSection() {
  const [message, setMessage] = useState("");
  const url = typeof window === "undefined" ? "" : window.location.origin;

  async function share() {
    setMessage("");
    if (navigator.share) {
      try {
        await navigator.share({ title: "매트노트", text: SHARE_TEXT, url });
        return;
      } catch (error) {
        if ((error as { name?: string }).name === "AbortError") return; // 사용자가 공유 창을 닫음
      }
    }
    try {
      await navigator.clipboard.writeText(`${SHARE_TEXT} ${url}`);
      setMessage("앱 주소를 복사했어요. 카톡 등에 붙여 넣어 보내 주세요.");
    } catch {
      setMessage(`이 주소를 보내 주세요: ${url}`);
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">주짓수 하는 친구에게 매트노트를 알려 주세요. 앱 주소만 보내고, 내 기록은 보내지 않아요.</p>
      <Button type="button" variant="outline" className="w-full" onClick={share}>친구에게 매트노트 알려주기</Button>
      {message && <p role="status" className="break-all text-sm">{message}</p>}
    </div>
  );
}
