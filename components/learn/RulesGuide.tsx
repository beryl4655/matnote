import { MATCH_MINUTES, RULE_CHANGES_2027, RULES_2027_EFFECTIVE, RULES_2027_UNCHANGED, RULES_2027_URL, RULE_TIPS, SCORES, WIN_ORDER } from "@/lib/learn";
import { TipList } from "@/components/learn/TipList";
import { DomesticRules } from "@/components/learn/DomesticRules";

function ScoreTable() {
  return (
    <ul className="divide-y rounded-lg border">
      {SCORES.map((s) => (
        <li key={s.name} className="flex items-center gap-3 px-3 py-2">
          <span className="w-10 shrink-0 text-center text-lg font-bold">{s.points}점</span>
          <span>
            <span className="block font-medium">{s.name}</span>
            <span className="block text-xs text-muted-foreground">{s.description}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

// 곧 시행되는 IBJJF 2027 변경점: 위 점수·시간 표는 그대로 쓰되, 바뀌는 것을 따로 모아 보여 준다.
function Changes2027() {
  return (
    <section className="rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-950/40">
      <h2 className="font-semibold">IBJJF 2027년 규정 변경 ({RULES_2027_EFFECTIVE}부터)</h2>
      <ul className="mt-2 space-y-2 text-sm">
        {RULE_CHANGES_2027.map((c) => (
          <li key={c.title}><span className="font-medium">{c.title}</span><span className="block text-muted-foreground">{c.detail}</span></li>
        ))}
      </ul>
      <p className="mt-2 text-sm">{RULES_2027_UNCHANGED}</p>
      <a href={RULES_2027_URL} target="_blank" rel="noopener noreferrer" className="-ml-1 mt-1 flex min-h-10 items-center px-1 text-sm font-medium underline-offset-2 hover:underline">IBJJF 공식 변경 안내 ↗</a>
    </section>
  );
}

export function RulesGuide() {
  return (
    <div className="space-y-5">
      <Changes2027 />
      <section>
        <h2 className="mb-1 text-sm font-semibold text-muted-foreground">점수</h2>
        <ScoreTable />
      </section>
      <section>
        <h2 className="mb-1 text-sm font-semibold text-muted-foreground">승패 정하는 순서</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">{WIN_ORDER.map((w) => <li key={w}>{w}</li>)}</ol>
      </section>
      <section>
        <h2 className="mb-1 text-sm font-semibold text-muted-foreground">성인부 경기 시간</h2>
        <p className="text-sm">{MATCH_MINUTES.map((m) => `${m.belt} ${m.minutes}분`).join(" · ")}</p>
      </section>
      <TipList tips={RULE_TIPS} />
      <DomesticRules />
    </div>
  );
}
