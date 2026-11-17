import ruleSets from "@/data/ruleSets.json";

type RuleSet = { key: string; name: string; officialUrl: string; facts: string[]; note?: string; extraLink?: { label: string; url: string } };

// 국내 대회는 대회마다 쓰는 규정이 다르다 (대부분 IBJJF 기반, 일부는 대한주짓수회·JJIF). 공식 규정을 보고 핵심만 짧게 다시 정리했고, 원문은 링크로만 단다.
export function DomesticRules() {
  return (
    <section id="domestic-rules" className="scroll-mt-20 space-y-3">
      <h2 className="text-sm font-semibold text-muted-foreground">국내 대회 규정</h2>
      <p className="text-sm text-muted-foreground">국내 대회는 대부분 IBJJF 규정을 기본으로 하고 대회마다 특별 규정을 더해요. 대회 일정 카드의 &lsquo;규정&rsquo;을 함께 보세요.</p>
      {(ruleSets as RuleSet[]).map((r) => (
        <div key={r.key} className="rounded-lg border p-3">
          <h3 className="font-semibold">{r.name}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{r.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          {r.note && <p className="mt-2 text-xs text-muted-foreground">{r.note}</p>}
          <div className="mt-1 flex flex-wrap gap-x-3">
            <a href={r.officialUrl} target="_blank" rel="noopener noreferrer" className="-ml-1 flex min-h-11 items-center px-1 text-sm font-medium underline-offset-2 hover:underline">공식 규정 보기 ↗</a>
            {r.extraLink && <a href={r.extraLink.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center px-1 text-sm font-medium underline-offset-2 hover:underline">{r.extraLink.label}</a>}
          </div>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">규정은 바뀔 수 있어요. 출전 전에는 꼭 대회 요강과 공식 규정을 확인하세요. (2026년 11월 확인)</p>
    </section>
  );
}
