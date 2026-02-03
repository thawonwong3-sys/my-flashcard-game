/// <reference lib="webworker" />

const CACHE_NAME = 'flashcards-v1';
const STATIC_ASSETS = ['/', '/index.html', '/manifest.json'];

// ใช้ any เพื่อข้ามการตรวจสอบ Type ที่เข้มงวดเกินไป
const selfAny: any = self;

selfAny.addEventListener('install', (event: any) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  selfAny.skipWaiting();
});

selfAny.addEventListener('activate', (event: any) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  selfAny.clients.claim();
});

selfAny.addEventListener('fetch', (event: any) => {
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((response) => {
      // ถ้ามีใน cache ให้ใช้เลย ถ้าไม่มีให้ไปโหลดจากเน็ต
      if (response) {
        return response;
      }
      return fetch(event.request);
    })
  );
});