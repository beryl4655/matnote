// 도장 안 신호 불량 대비 오프라인 캐시. 같은 출처 요청만 다루며 외부로는 아무것도 보내지 않는다.
// ponytail: 네트워크 우선 + 방문한 파일만 캐시. 미방문 화면의 오프라인 진입까지 필요하면 빌드 산출물 전체 프리캐시로 교체.
const CACHE = "matnote-v2";
const PRECACHE = ["/", "/record/", "/records/", "/insights/", "/settings/"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  // 새 배포 직후 HTTP 캐시의 옛 HTML이 지워진 CSS·JS를 가리키지 않도록 화면 이동은 항상 서버에 재검증한다.
  const networkRequest = request.mode === "navigate" ? fetch(request, { cache: "no-cache" }) : fetch(request);
  event.respondWith(
    networkRequest
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match("/"))),
  );
});
