/* 핏룸 서비스 워커: 앱 셸을 미리 캐시하고, 네트워크 우선으로 최신 파일을 보여 줍니다. */
const VERSION = 'v1';
const CACHE_NAME = `fitroom-shell-${VERSION}`;

// 오프라인에서도 열려야 하는 앱 셸 (모두 같은 출처의 상대 경로)
const CORE_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './manifest.json',
  './share-data.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((url) => cache.add(new Request(url, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
      .catch(() => undefined)
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('fitroom-shell-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .catch(() => undefined)
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  // 같은 출처의 http(s) 요청만 다룹니다.
  if (url.origin !== self.location.origin) return;

  // 페이지 이동: 네트워크 우선, 오프라인이면 캐시된 페이지 → 마지막으로 앱 셸
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          return (await cache.match(req, { ignoreSearch: true }))
            || (await cache.match('./index.html'))
            || new Response('오프라인 상태입니다. 연결 후 다시 시도해 주세요.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            });
        })
    );
    return;
  }

  // 정적 파일: 네트워크 우선, 실패하면 캐시
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => undefined);
        }
        return res;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const hit = await cache.match(req, { ignoreSearch: true });
        return hit || new Response('', { status: 504, statusText: 'Offline' });
      })
  );
});
