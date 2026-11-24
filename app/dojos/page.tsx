"use client";

import { useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { MY_DOJO_MAX, MY_DOJO_MEMO_MAX, MY_DOJO_NAME_MAX } from "@/lib/constants";
import { addMyDojo, loadSettings, removeMyDojo } from "@/lib/settings";
import { WEEKDAY_LABELS, openMatSummary } from "@/lib/openMats";
import { cn } from "@/lib/utils";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// 도장 찾기는 지도 앱에 맡긴다. 앱은 도장 목록을 갖지 않고(남의 목록을 옮기면 권리 문제), 위치도 다루지 않는다.
// 버튼을 누를 때만 지도 앱(웹)으로 넘어가며, 그 전에는 어떤 요청도 보내지 않는다.
const kakaoSearch = (q: string) => `https://map.kakao.com/link/search/${encodeURIComponent(q)}`;
const naverSearch = (q: string) => `https://map.naver.com/p/search/${encodeURIComponent(q)}`;
const SEARCH_WORD = "주짓수";

function MapButtons() {
  return (
    <section className="space-y-2">
      <h2 className="font-semibold">내 주변 주짓수 도장 찾기</h2>
      <div className="grid grid-cols-2 gap-2">
        <Button asChild size="lg" variant="outline"><a href={kakaoSearch(SEARCH_WORD)} target="_blank" rel="noopener noreferrer">카카오맵</a></Button>
        <Button asChild size="lg" variant="outline"><a href={naverSearch(SEARCH_WORD)} target="_blank" rel="noopener noreferrer">네이버지도</a></Button>
      </div>
      <p className="text-sm text-muted-foreground">지도 앱이 내 위치 주변의 주짓수 도장을 찾아 줘요. 매트노트는 위치를 받지 않아요.</p>
      <p className="text-sm text-muted-foreground">다른 도장 오픈매트에 갈 때는 다니는 도장 관장님께 먼저 말씀드리는 게 예의예요.</p>
      <Link href="/community/" className="-ml-1 flex min-h-11 items-center px-1 text-sm font-medium underline-offset-2 hover:underline">오픈매트 정보는 커뮤니티 메뉴에서 찾아보세요&nbsp;›</Link>
    </section>
  );
}

// 오픈매트 요일(여러 개)과 시작 시간(선택). 고르면 홈에 "이번 주 오픈매트"로 보여 준다.
function OpenMatFields({ days, time, onDays, onTime }: { days: number[]; time: string; onDays: (d: number[]) => void; onTime: (t: string) => void }) {
  const toggle = (d: number) => onDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d]);
  return (
    <fieldset className="space-y-1 text-sm">
      <legend className="font-medium">오픈매트 요일 (선택)</legend>
      {/* 7칸을 한 줄에 나눠 담는다 — 넘치면 "토"만 다음 줄에 혼자 남는다 */}
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAY_LABELS.map((label, d) => (
          <button key={label} type="button" aria-pressed={days.includes(d)} onClick={() => toggle(d)}
            className={cn("min-h-11 min-w-0 rounded-full border text-sm", days.includes(d) ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
            {label}
          </button>
        ))}
      </div>
      {days.length > 0 && (
        <label className="block space-y-1 pt-1">
          <span className="font-medium">시작 시간 (선택)</span>
          <Input type="time" value={time} onChange={(e) => onTime(e.target.value)} />
        </label>
      )}
    </fieldset>
  );
}

function AddForm({ full }: { full: boolean }) {
  const [name, setName] = useState("");
  const [memo, setMemo] = useState("");
  const [days, setDays] = useState<number[]>([]);
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await addMyDojo(name, memo, { days, time: time || undefined });
      if (result === "duplicate") setMessage("이미 적어 둔 도장이에요.");
      else if (result === "full") setMessage(`도장은 ${MY_DOJO_MAX}곳까지 적어 둘 수 있어요. 하나를 지우고 다시 저장해 주세요.`); // 다른 탭에서 마지막 자리를 채운 경우, 입력은 그대로 둔다
      else {
        setName("");
        setMemo("");
        setDays([]);
        setTime("");
      }
    } catch {
      setMessage("저장하지 못했어요. 폰 저장 공간을 확인하고 다시 눌러 주세요."); // 입력은 그대로 둔다
    } finally {
      setBusy(false);
    }
  }

  if (full) return <p className="text-sm text-muted-foreground">도장은 {MY_DOJO_MAX}곳까지 적어 둘 수 있어요.</p>;
  return (
    <form onSubmit={submit} className="space-y-2 rounded-lg border p-3">
      <label className="block space-y-1 text-sm">
        <span className="font-medium">도장 이름</span>
        <Input id="my-dojo-name" value={name} maxLength={MY_DOJO_NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="예: 우리동네 주짓수" />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">메모 (선택)</span>
        <Input id="my-dojo-memo" value={memo} maxLength={MY_DOJO_MEMO_MAX} onChange={(e) => setMemo(e.target.value)} placeholder="예: 참가비 1만원, 도복 지참" />
      </label>
      <OpenMatFields days={days} time={time} onDays={setDays} onTime={setTime} />
      <Button type="submit" className="w-full" disabled={!name.trim() || busy}>저장</Button>
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
    </form>
  );
}

// 내가 다니거나 가 보고 싶은 도장을 직접 적어 둔다. 이 기기에만 저장되고 백업 파일에 함께 들어간다.
function MyDojos() {
  const settings = useLiveQuery(loadSettings);
  if (settings === undefined) return <div className="min-h-40" />;
  const list = settings?.myDojos ?? [];

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">내 도장</h2>
      <p className="text-sm text-muted-foreground">다니는 도장이나 가 보고 싶은 도장을 적어 두세요. 오픈매트 요일을 고르면 홈에서 이번 주 일정을 알려 드려요. 이 폰에만 저장돼요.</p>
      {list.length > 0 && (
        <ul className="divide-y rounded-lg border">
          {list.map((d, i) => (
            <li key={`${d.name}-${i}`} className="flex items-center gap-2 py-2 pl-3 pr-1">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{d.name}</p>
                {d.openMat && <p className="text-sm">오픈매트 {openMatSummary(d.openMat)}</p>}
                {d.memo && <p className="text-sm text-muted-foreground">{d.memo}</p>}
              </div>
              <Button asChild size="sm" variant="outline"><a href={kakaoSearch(d.name)} target="_blank" rel="noopener noreferrer" aria-label={`${d.name} 지도에서 보기`}>지도</a></Button>
              <Button size="sm" variant="ghost" onClick={() => window.confirm(`${d.name}을(를) 지울까요?`) && removeMyDojo(d)} aria-label={`${d.name} 지우기`}>삭제</Button>
            </li>
          ))}
        </ul>
      )}
      <AddForm full={list.length >= MY_DOJO_MAX} />
    </section>
  );
}

export default function DojosPage() {
  return (
    <PageShell title="도장 찾기">
      <div className="space-y-8 pb-6">
        <MapButtons />
        <MyDojos />
      </div>
    </PageShell>
  );
}
