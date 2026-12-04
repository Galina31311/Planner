const CACHE_NAME = 'planner-v1';

// Список файлов, которые нужно сохранить в память телефона
const urlsToCache = [
  './',
  './index.html',
  './manifest.json'
];

// Установка (сохраняем файлы в кэш)
self.addEventListener('install', event => {
  self.skipWaiting(); // Принудительно активируем новый SW
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
});

// Активация (удаляем старый кэш, если он был)
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Перехват запросов (работаем офлайн)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Если файл есть в кэше — отдаем его
      if (response) return response;
      
      // Если нет — пробуем скачать из интернета
      return fetch(event.request).then(networkResponse => {
         if (networkResponse && networkResponse.status === 200) {
             const responseClone = networkResponse.clone();
             caches.open(CACHE_NAME).then(cache => {
                 cache.put(event.request, responseClone);
             });
         }
         return networkResponse;
      });
    })
  );
});
