"use client";

import { useState } from "react";
import { DOJO_TAGS, type DojoTag, areasOf, filterDojos, sortDojos } from "@/lib/dojos";
import { DOJOS } from "@/lib/dojoData";
import { useFavorites } from "@/components/FavoriteButton";
import { PageShell } from "@/components/PageShell";
import { DojoCard } from "@/components/dojos/DojoCard";
import { useMyPosition } from "@/components/dojos/useMyPosition";
import { SELECT_CLASS } from "@/components/ui/select-class";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const AREAS = areasOf(DOJOS);

function TagToggles({ selected, onToggle }: { selected: DojoTag[]; onToggle: (t: DojoTag) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {DOJO_TAGS.map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={selected.includes(t)}
          onClick={() => onToggle(t)}
          className={cn("min-h-10 rounded-full border px-3.5 text-sm", selected.includes(t) ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function AreaSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select aria-label="지역" className={SELECT_CLASS} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">전체 지역</option>
      {AREAS.map(({ region, districts }) => (
        <optgroup key={region} label={region}>
          <option value={region}>{region} 전체</option>
          {districts.map((d) => <option key={d} value={`${region} ${d}`}>{d}</option>)}
        </optgroup>
      ))}
    </select>
  );
}

function NearbyButton({ location }: { location: ReturnType<typeof useMyPosition> }) {
  if (location.position) return <Button variant="outline" className="min-h-10 shrink-0" onClick={location.clear}>가까운 순 해제</Button>;
  return (
    <Button variant="outline" className="min-h-10 shrink-0" onClick={location.request} disabled={location.status === "loading"}>
      {location.status === "loading" ? "위치 확인 중…" : "내 주변 가까운 순"}
    </Button>
  );
}

// 824곳을 한 번에 그리면 화면이 열릴 때·검색 글자를 칠 때마다 버벅인다. 먼저 일부만 보이고 "더 보기"로 늘린다.
const PAGE_SIZE = 30;

export default function DojosPage() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [tags, setTags] = useState<DojoTag[]>([]);
  const location = useMyPosition();
  const toggleTag = (t: DojoTag) => setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const favorites = useFavorites("favoriteDojos") ?? [];
  const pool = onlyFavorites ? DOJOS.filter((d) => favorites.includes(d.id)) : DOJOS;
  const dojos = sortDojos(filterDojos(pool, { query, area, tags }), location.position);
  // 검색·필터가 바뀌면 다시 처음 30곳부터 보여 준다.
  const filterKey = JSON.stringify([query, area, tags, onlyFavorites, !!location.position]);
  const [more, setMore] = useState({ key: "", count: PAGE_SIZE });
  const shown = more.key === filterKey ? more.count : PAGE_SIZE;

  return (
    <PageShell title="도장 찾기">
      <div className="mb-4 space-y-3">
        <Input type="search" placeholder="도장 이름·지역·계열 검색" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="flex gap-2">
          <AreaSelect value={area} onChange={setArea} />
          <NearbyButton location={location} />
        </div>
        <TagToggles selected={tags} onToggle={toggleTag} />
        <button type="button" aria-pressed={onlyFavorites} onClick={() => setOnlyFavorites((v) => !v)}
          className={cn("min-h-10 rounded-full border px-3.5 text-sm", onlyFavorites ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
          ★ 즐겨찾기한 도장 {favorites.length}
        </button>
        {location.status === "error" && (
          <p className="text-sm text-destructive">위치를 확인하지 못했습니다. 폰 설정에서 위치 권한을 허용했는지 확인해 주세요.</p>
        )}
        {location.position && <p className="text-xs text-muted-foreground">내 위치는 거리 계산에만 쓰고, 저장하거나 어디에도 보내지 않습니다.</p>}
      </div>
      <p className="mb-2 text-sm text-muted-foreground">{dojos.length}곳 · 전국 17개 시·도의 도장이 등록되어 있습니다</p>
      <div className="space-y-2 pb-4">
        {dojos.slice(0, shown).map((d) => <DojoCard key={d.id} dojo={d} from={location.position} />)}
        {dojos.length > shown && (
          <Button variant="outline" className="min-h-12 w-full" onClick={() => setMore({ key: filterKey, count: shown + PAGE_SIZE })}>
            더 보기 (남은 {dojos.length - shown}곳)
          </Button>
        )}
        {dojos.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {onlyFavorites && favorites.length === 0 ? "아직 즐겨찾기한 도장이 없습니다. 도장 정보 화면의 ☆를 누르면 여기에 모입니다." : "조건에 맞는 도장이 없습니다."}
          </p>
        )}
      </div>
    </PageShell>
  );
}
