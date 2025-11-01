
const CACHE_NAME = 'gemini-expense-tracker-v3';
const URLS_TO_CACHE = [
  // Core shell
  '/',
  '/index.html',
  '/manifest.json',

  // Icons
  '/icon-96x96.png',
  '/icon-144x144.png',
  '/icon-192x192.png',
  '/icon-512x512.png',

  // Application code
  '/index.tsx',
  '/App.tsx',
  '/types.ts',
  '/components/Header.tsx',
  '/components/ExpenseForm.tsx',
  '/components/Summary.tsx',
  '/components/ExpenseList.tsx',
  '/components/ExpenseItem.tsx',
  '/components/CategoryChart.tsx',

  // External dependencies from CDN
  'https://cdn.tailwindcss.com',
  'https://aistudiocdn.com/react@^19.2.0',
  'https://aistudiocdn.com/react-dom@^19.2.0/client',
  'https://aistudiocdn.com/recharts@^3.3.0'
];

// Install event: triggered when the service worker is first installed.
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache and caching files:', URLS_TO_CACHE);
        return cache.addAll(URLS_TO_CACHE);
      })
  );
});

// Activate event: triggered when the service worker becomes active.
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event: triggered for every network request.
// Implements a cache-first, with network fallback and background update strategy.
self.addEventListener('fetch', event => {
  // We only want to cache GET requests.
  if (event.request.method !== 'GET' || event.request.url.startsWith('chrome-extension://')) {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(cache => {
      return cache.match(event.request).then(cachedResponse => {
        const fetchPromise = fetch(event.request).then(networkResponse => {
          // Check if we received a valid response
          if (networkResponse && networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(error => {
          console.error('Fetch failed; returning offline page instead.', error);
          // When offline, fetch will throw an error. We've already served from cache if available.
        });

        // Return cached response immediately if found, otherwise wait for the network response.
        return cachedResponse || fetchPromise;
      });
    })
  );
});
