import { STRETCHES, STRETCH_CAUTIONS, STRETCH_DISCLAIMER } from "@/lib/stretches";

// 흰띠 첫걸음 > 기초 스트레칭. 동작마다 접어 두고, 펼치면 방법·유지 시간·주의점·출처를 보여 준다.
export function StretchSection() {
  return (
    <section className="mt-6">
      <h2 className="font-bold">기초 스트레칭</h2>
      <p className="mb-2 text-sm text-muted-foreground">수업 전후로 주짓수에서 많이 쓰는 부위를 풀어 줘요. 눌러서 방법을 보세요.</p>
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
                <p className="text-xs text-muted-foreground">
                  출처: {s.sources.map((url, i) => (
                    <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{new URL(url).hostname.replace(/^www\./, "")}{i < s.sources.length - 1 ? ", " : ""}</a>
                  ))}
                </p>
              </div>
            </details>
          </li>
        ))}
      </ul>
      <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
        {STRETCH_CAUTIONS.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <p className="mt-1 text-xs text-muted-foreground">{STRETCH_DISCLAIMER}</p>
    </section>
  );
}
