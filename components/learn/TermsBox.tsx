import Link from "next/link";
import { termsIn } from "@/lib/glossary";

// 기술 화면: 설명에 나온 용어를 접어서 풀이한다 (처음 시작한 사람이 "가드? 패스?"에서 막히지 않게).
export function TermsBox({ text, ownName }: { text: string; ownName: string }) {
  const terms = termsIn(text, ownName);
  if (terms.length === 0) return null;
  return (
    <details className="group mt-5 rounded-lg border">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <span>처음 보는 말이 있나요? 용어 풀이 {terms.length}개</span>
        <span aria-hidden className="text-muted-foreground transition-transform group-open:rotate-90">›</span>
      </summary>
      <dl className="space-y-2 px-3 pb-3 text-sm">
        {terms.map((t) => (
          <div key={t.term}>
            <dt className="font-medium">{t.term}</dt>
            <dd className="text-muted-foreground">{t.meaning}</dd>
          </div>
        ))}
      </dl>
      <Link href="/learn/terms/" className="mx-3 mb-2 flex min-h-11 items-center text-sm font-medium underline-offset-2 hover:underline">전체 용어 보기&nbsp;›</Link>
    </details>
  );
}
