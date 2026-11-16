import { MATCH_MINUTES, RULE_TIPS, SCORES, WIN_ORDER } from "@/lib/learn";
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

export function RulesGuide() {
  return (
    <div className="space-y-5">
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
