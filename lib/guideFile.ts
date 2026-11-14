import { useEffect, useState } from "react";
import type { TechniqueGuide } from "@/lib/techniqueGuide";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";

// 기술별 교본 파일(public/guides/<번호>.json, scripts/split-guides.mjs가 빌드 때 만듦)을 연 기술 것만 받는다.
// 번호 = 가벼운 색인의 순서. 같은 사이트 파일이며, 앱 설치 때 함께 저장돼 오프라인에서도 열린다.
const FILE_NUMBER = new Map(TECHNIQUE_INDEX.map((t, i) => [t.nameKo, i]));

export const hasGuide = (nameKo: string) => FILE_NUMBER.has(nameKo);

type Loaded = { nameKo: string; guide?: TechniqueGuide; failed?: boolean };
export type GuideState = { status: "missing" | "loading" | "failed" } | { status: "ready"; guide: TechniqueGuide };

export function useGuide(nameKo: string): GuideState {
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    const n = FILE_NUMBER.get(nameKo);
    if (n === undefined) return;
    let cancelled = false;
    fetch(`/guides/${n}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<TechniqueGuide>;
      })
      .then((guide) => !cancelled && setLoaded({ nameKo, guide }))
      .catch(() => !cancelled && setLoaded({ nameKo, failed: true }));
    return () => {
      cancelled = true;
    };
  }, [nameKo]);

  if (!FILE_NUMBER.has(nameKo)) return { status: "missing" };
  if (!loaded || loaded.nameKo !== nameKo) return { status: "loading" }; // 다른 기술로 넘어간 직후엔 이전 결과를 쓰지 않는다
  return loaded.guide ? { status: "ready", guide: loaded.guide } : { status: "failed" };
}
