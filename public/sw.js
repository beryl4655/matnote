// 도장 안 신호 불량 대비 오프라인 캐시. 같은 출처 요청만 다루며 외부로는 아무것도 보내지 않는다.
// 아래 두 줄은 빌드 후 scripts/precache.mjs가 실제 산출물 목록과 내용 해시로 교체한다.
const BUILD_ID = "dev";
const PRECACHE = ["/"];
const CACHE = `matnote-${BUILD_ID}`;
// 기술 그림은 업데이트해도 지우지 않는 별도 저장소에 둔다 (설정의 "미리 받기"로 받은 그림이 남도록).
// 이름을 바꾸면 lib/offlineImages.ts의 IMAGE_CACHE도 같이 바꾼다.
const IMAGE_CACHE = "matnote-images";
const cacheFor = (url) => (new URL(url).pathname.startsWith("/techniques/") ? IMAGE_CACHE : CACHE);

// 설치 시 모든 화면·JS·CSS를 미리 받아, 한 번도 열지 않은 화면도 오프라인에서 열리게 한다.
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key !== IMAGE_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

// 오프라인일 때: Next가 붙이는 ?_rsc= 쿼리를 무시하고 찾는다. 화면 이동만 홈으로 대체하고,
// JS·CSS 요청에 HTML을 돌려주지 않는다 (돌려주면 "Unexpected token '<'" 오류가 난다).
async function fromCache(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  if (request.mode === "navigate") return caches.match("/");
  return Response.error();
}

// 기술 그림: 저장본이 있으면 바로 보여 주고(신호가 약해도 기다리지 않음), 뒤에서 새로 받아 저장본을 바꿔 둔다.
async function imageFirst(event) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(event.request);
  const refresh = fetch(event.request)
    .then((response) => {
      if (response.ok) return cache.put(event.request, response.clone()).then(() => response);
      return response;
    })
    .catch(() => cached ?? Response.error());
  if (cached) {
    event.waitUntil(refresh.catch(() => undefined));
    return cached;
  }
  return refresh;
}

// 신호가 아주 약하면 fetch가 수십 초 걸린다. 3초 안에 답이 없고 저장본이 있으면 저장본을 보여 준다.
const NETWORK_TIMEOUT_MS = 3000;
// 저장 열쇠는 주소 뒤 ?값을 뺀 경로로 한다 (?id=·?_rsc= 마다 항목이 쌓이지 않게. 찾을 때도 ?값을 무시한다).
const cacheKey = (url) => {
  const u = new URL(url);
  return u.origin + u.pathname;
};

function networkFirst(event) {
  const { request } = event;
  // 새 배포 직후 HTTP 캐시의 옛 HTML이 지워진 CSS·JS를 가리키지 않도록 화면 이동은 항상 서버에 재검증한다.
  const network = (request.mode === "navigate" ? fetch(request, { cache: "no-cache" }) : fetch(request)).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then((cache) => cache.put(cacheKey(request.url), copy)));
    }
    return response;
  });
  const slow = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS))
    .then(() => caches.match(request, { ignoreSearch: true }))
    .then((cached) => cached ?? network);
  return Promise.race([network, slow]).catch(() => fromCache(request));
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (cacheFor(request.url) === IMAGE_CACHE) {
    event.respondWith(imageFirst(event));
    return;
  }

  // 설치 때 받아 둔 이번 빌드 파일(화면 HTML·JS·CSS·교본·자세 그림)은 저장본을 먼저 쓴다.
  // 앱을 열 때마다 인터넷 응답(최대 3초)을 기다리면 그동안 아이폰이 하얀 화면만 보여 줘 번쩍인다.
  // 저장소가 빌드마다 따로라 HTML과 JS가 서로 어긋나지 않는다. 새 배포는 뒤에서 받아 두고 다음 실행부터 적용된다.
  event.respondWith(caches.match(request, { ignoreSearch: true, cacheName: CACHE }).then((cached) => cached ?? networkFirst(event)));
});
