import { STRETCHES, STRETCH_CAUTIONS, STRETCH_CAUTION_SOURCES, STRETCH_DISCLAIMER } from "@/lib/stretches";

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

// 출처 링크: 한 줄에 하나씩, 누르기 쉽게 44px 높이로.
function SourceLinks({ urls }: { urls: string[] }) {
  return (
    <ul className="text-xs text-muted-foreground">
      {urls.map((url) => (
        <li key={url}>
          <a href={url} target="_blank" rel="noopener noreferrer" className="-ml-1 flex min-h-11 items-center px-1 underline underline-offset-2">출처: {hostOf(url)} ↗</a>
        </li>
      ))}
    </ul>
  );
}

// 흰띠 첫걸음 > 기초 스트레칭. 동작마다 접어 두고, 펼치면 방법·유지 시간·주의점·출처를 보여 준다.
export function StretchSection() {
  return (
    <section className="mt-6">
      <h2 className="font-bold">기초 스트레칭</h2>
      <p className="mb-2 text-sm text-muted-foreground">주짓수에서 많이 쓰는 부위를 풀어 줘요. 수업이 끝나 몸이 따뜻할 때 해 보세요. 눌러서 방법을 보세요.</p>
      <ul className="divide-y rounded-lg border">
        {STRETCHES.map((s) => (
          <li key={s.id}>
            <details className="group">
              <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 active:bg-muted [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block">{s.nameKo}</span>
                  <span className="block text-xs text-muted-foreground">{s.area}</span>
                </span>
                <span aria-hidden className="shrink-0 text-xs text-muted-foreground transition-transform group-open:rotate-90">›</span>
              </summary>
              <div className="space-y-2 px-3 pb-3 text-sm">
                <p className="text-muted-foreground">{s.why}</p>
                <ol className="list-decimal space-y-1 pl-5">
                  {s.steps.map((step) => <li key={step}>{step}</li>)}
                </ol>
                <p><b>유지</b> {s.hold}</p>
                <p><b>주의</b> {s.caution}</p>
                <SourceLinks urls={s.sources} />
              </div>
            </details>
          </li>
        ))}
      </ul>
      <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
        {STRETCH_CAUTIONS.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <SourceLinks urls={STRETCH_CAUTION_SOURCES} />
      <p className="text-xs text-muted-foreground">{STRETCH_DISCLAIMER}</p>
    </section>
  );
}
