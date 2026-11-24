import { useEffect, useState } from "react";
import type { TechniqueGuide } from "@/lib/techniqueGuide";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";

// 기술별 교본 파일(public/guides/<번호>.json, scripts/split-guides.mjs가 빌드 때 만듦)을 연 기술 것만 받는다.
// 번호 = 가벼운 색인의 순서. 같은 사이트 파일이며, 앱 설치 때 함께 저장돼 오프라인에서도 열린다.
const FILE_NUMBER = new Map(TECHNIQUE_INDEX.map((t, i) => [t.nameKo, i]));

export const hasGuide = (nameKo: string) => FILE_NUMBER.has(nameKo);

type Loaded = { nameKo: string; guide?: TechniqueGuide; failed?: boolean };
export type GuideState = { status: "missing" | "loading" | "failed" } | { status: "ready"; guide: TechniqueGuide };

// 한 번 받은 교본은 앱을 켜 둔 동안 기억한다 — 다시 열면 기다림 없이 바로 그린다.
const fetched = new Map<string, Promise<TechniqueGuide>>();
const ready = new Map<string, TechniqueGuide>();

function loadGuide(nameKo: string, n: number) {
  let p = fetched.get(nameKo);
  if (!p) {
    p = fetch(`/guides/${n}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<TechniqueGuide>;
    });
    p.then((g) => ready.set(nameKo, g), () => fetched.delete(nameKo)); // 실패하면 다음에 다시 받는다
    fetched.set(nameKo, p);
  }
  return p;
}

// 목록에서 기술을 누르는 순간 미리 받기 시작한다.
export function preloadGuide(nameKo: string) {
  const n = FILE_NUMBER.get(nameKo);
  if (n !== undefined) loadGuide(nameKo, n).catch(() => {});
}

export function useGuide(nameKo: string): GuideState {
  const [loaded, setLoaded] = useState<Loaded | null>(() => (ready.has(nameKo) ? { nameKo, guide: ready.get(nameKo) } : null));

  useEffect(() => {
    const n = FILE_NUMBER.get(nameKo);
    if (n === undefined) return;
    let cancelled = false;
    loadGuide(nameKo, n)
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
