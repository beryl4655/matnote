import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";

// public/sw.js의 IMAGE_CACHE와 같은 이름이어야 한다.
export const IMAGE_CACHE = "matnote-images";

export const TECHNIQUE_IMAGE_URLS = [...new Set(TECHNIQUE_INDEX.flatMap((t) => (t.image ? [`/techniques/${t.image}.webp`] : [])))];

// 이 기기에 이미 저장된 기술 그림 수 (캐시를 못 쓰는 환경이면 0).
export async function countSavedImages() {
  if (!("caches" in window)) return 0;
  const cache = await caches.open(IMAGE_CACHE);
  const saved = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
  return TECHNIQUE_IMAGE_URLS.filter((u) => saved.has(u)).length;
}

// 아직 없는 그림만 하나씩 받아 저장한다. 같은 사이트 파일만 받고 외부로는 아무것도 보내지 않는다.
export async function saveAllImages(onProgress: (done: number) => void) {
  const cache = await caches.open(IMAGE_CACHE);
  const saved = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
  let done = TECHNIQUE_IMAGE_URLS.filter((u) => saved.has(u)).length;
  for (const url of TECHNIQUE_IMAGE_URLS) {
    if (saved.has(url)) continue;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`그림을 받지 못했습니다 (${response.status}).`);
    await cache.put(url, response);
    onProgress(++done);
  }
}
