import { GLOSSARY } from "@/lib/glossary";
import { PageShell } from "@/components/PageShell";

// 배우기 > 주짓수 용어: 처음 시작한 사람이 자주 듣는 말을 쉬운 말로.
// 띄어쓰기만 다른 별칭(오픈가드)은 검색용이라 보여 주지 않는다
const shownAliases = (t: { term: string; aliases?: string[] }) => (t.aliases ?? []).filter((a) => a !== t.term.replace(/ /g, ""));

export default function TermsPage() {
  return (
    <PageShell title="주짓수 용어">
      <p className="text-muted-foreground">수업에서 자주 듣는 말을 쉬운 말로 풀었어요.</p>
      <dl className="mt-4 divide-y rounded-lg border">
        {GLOSSARY.map((t) => (
          <div key={t.term} className="px-3 py-3">
            <dt className="font-semibold">{t.term}{shownAliases(t).length > 0 && <span className="ml-1.5 text-sm font-normal text-muted-foreground">({shownAliases(t).join(", ")})</span>}</dt>
            <dd className="mt-0.5 text-sm text-muted-foreground">{t.meaning}</dd>
          </div>
        ))}
      </dl>
      <div className="pb-6" />
    </PageShell>
  );
}
