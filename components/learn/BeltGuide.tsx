import { ADULT_BELTS, BELT_TIPS } from "@/lib/learn";
import { TipList } from "@/components/learn/TipList";

export function BeltGuide() {
  return (
    <div className="space-y-4">
      <ol className="divide-y rounded-lg border">
        {ADULT_BELTS.map((b, i) => (
          <li key={b.belt} className="px-3 py-2">
            <p className="font-semibold">{i + 1}. {b.belt}</p>
            <p className="text-sm text-muted-foreground">{b.minAge} · 다음 띠까지 {b.minTime}</p>
          </li>
        ))}
      </ol>
      <TipList tips={BELT_TIPS} />
    </div>
  );
}
