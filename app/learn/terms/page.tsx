"use client";

import { useEffect } from "react";
import { GLOSSARY } from "@/lib/glossary";
import { PageShell } from "@/components/PageShell";

// 배우기 > 주짓수 용어: 처음 시작한 사람이 자주 듣는 말을 쉬운 말로.
// 띄어쓰기만 다른 별칭(오픈가드)은 검색용이라 보여 주지 않는다
const shownAliases = (t: { term: string; aliases?: string[] }) => (t.aliases ?? []).filter((a) => a !== t.term.replace(/ /g, ""));

// 검색에서 용어를 눌러 오면(#용어) 그 줄을 잠깐 칠해 어디인지 보이게 한다.
// 앱 안 이동은 주소만 바꿔 브라우저의 :target 표시가 켜지지 않으므로 직접 표시한다.
function useHighlightTarget() {
  useEffect(() => {
    try {
      document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.setAttribute("data-hit", "");
    } catch {
      // 주소 # 뒤가 깨진 글자면 표시 없이 둔다.
    }
  }, []);
}

export default function TermsPage() {
  useHighlightTarget();
  return (
    <PageShell title="주짓수 용어">
      <p className="text-muted-foreground">수업에서 자주 듣는 말을 쉬운 말로 풀었어요.</p>
      <dl className="mt-4 divide-y rounded-lg border">
        {GLOSSARY.map((t) => (
          <div key={t.term} id={t.term} className="term-row scroll-mt-20 px-3 py-3">
            <dt className="font-semibold">{t.term}{shownAliases(t).length > 0 && <span className="ml-1.5 text-sm font-normal text-muted-foreground">({shownAliases(t).join(", ")})</span>}</dt>
            <dd className="mt-0.5 text-sm text-muted-foreground">{t.meaning}</dd>
          </div>
        ))}
      </dl>
      <div className="pb-6" />
    </PageShell>
  );
}
