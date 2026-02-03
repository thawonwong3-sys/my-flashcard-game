/// <reference lib="webworker" />

const CACHE_NAME = 'flashcards-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Install event
self.addEventListener('install', (event: any) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  (self as any).skipWaiting();
});

// Activate event
self.addEventListener('activate', (event: any) => {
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
  (self as any).clients.claim();
});

// Fetch event
self.addEventListener('fetch', (event: any) => {
  // ข้าม request ที่ไม่ใช่ http/https (เช่น chrome-extension)
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((response) => {
      // ถ้ามีใน cache ให้ใช้เลย ถ้าไม่มีให้ไปโหลดจากเน็ต
      return response || fetch(event.request);
    })
  );
});