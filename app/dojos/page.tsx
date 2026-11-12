"use client";

import { useState } from "react";
import { DOJOS, DOJO_TAGS, type DojoTag, filterDojos, regionsOf, sortDojos } from "@/lib/dojos";
import { PageShell } from "@/components/PageShell";
import { DojoCard } from "@/components/dojos/DojoCard";
import { useMyPosition } from "@/components/dojos/useMyPosition";
import { SELECT_CLASS } from "@/components/record/SparringFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const REGIONS = regionsOf(DOJOS);
const HAS_SAMPLES = DOJOS.some((d) => d.isSample);

function TagToggles({ selected, onToggle }: { selected: DojoTag[]; onToggle: (t: DojoTag) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {DOJO_TAGS.map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={selected.includes(t)}
          onClick={() => onToggle(t)}
          className={cn("rounded-full border px-3 py-1 text-sm", selected.includes(t) ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function NearbyButton({ location }: { location: ReturnType<typeof useMyPosition> }) {
  if (location.position) return <Button variant="outline" size="sm" onClick={location.clear}>가까운 순 해제</Button>;
  return (
    <Button variant="outline" size="sm" onClick={location.request} disabled={location.status === "loading"}>
      {location.status === "loading" ? "위치 확인 중…" : "내 주변 가까운 순"}
    </Button>
  );
}

export default function DojosPage() {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [tags, setTags] = useState<DojoTag[]>([]);
  const location = useMyPosition();
  const toggleTag = (t: DojoTag) => setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  const dojos = sortDojos(filterDojos(DOJOS, { query, region, tags }), location.position);

  return (
    <PageShell title="도장 찾기">
      {HAS_SAMPLES && (
        <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">지금 보이는 도장은 화면 확인용 예시입니다. 실제 도장 정보는 곧 채워집니다.</p>
      )}
      <div className="mb-4 space-y-3">
        <Input type="search" placeholder="도장 이름·지역·계열 검색" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="flex gap-2">
          <select aria-label="지역" className={SELECT_CLASS} value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">전체 지역</option>
            {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <NearbyButton location={location} />
        </div>
        <TagToggles selected={tags} onToggle={toggleTag} />
        {location.status === "error" && (
          <p className="text-sm text-destructive">위치를 확인하지 못했습니다. 폰 설정에서 위치 권한을 허용했는지 확인해 주세요.</p>
        )}
        {location.position && <p className="text-xs text-muted-foreground">내 위치는 거리 계산에만 쓰고, 저장하거나 어디에도 보내지 않습니다.</p>}
      </div>
      <p className="mb-2 text-sm text-muted-foreground">{dojos.length}곳</p>
      <div className="space-y-2 pb-4">
        {dojos.map((d) => <DojoCard key={d.id} dojo={d} from={location.position} />)}
        {dojos.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">조건에 맞는 도장이 없습니다.</p>}
      </div>
    </PageShell>
  );
}
