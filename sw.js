const CACHE_NAME = 'ds-demo-app-v15';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/css/style.css',
  '/css/style-3d.css',
  '/css/profile-space.css',
  '/css/liquid-motion.css',
  '/js/main.js',
  '/js/ui-3d.js',
  '/js/profile-space.js',
  '/js/liquid-motion.js',
  '/js/three-core.js',
  '/stack.html',
  '/queue.html',
  '/linkedlist.html',
  '/hanoi.html',
  '/dsa-lab.html',
  '/circular-list.html',
  '/sparse-matrix.html',
  '/binary-tree.html',
  '/bst.html',
  '/avl.html',
  '/traversals.html',
  '/js/circular-list.js',
  '/js/sparse-matrix.js',
  '/js/binary-tree.js',
  '/js/bst.js',
  '/js/avl.js',
  '/js/traversals.js',
  '/manifest.json?v=15',
  '/assets/liquid-motion-bg.jpg?v=15',
  '/assets/profile/naveen-profile.png',
  '/assets/profile-photo.jpg',
  '/assets/shining-moon.png',
  '/assets/earth-horizon.jpg',
  '/assets/icons/app-icon.png?v=15',
  '/assets/icons/icon-192.png?v=15',
  '/assets/icons/icon-512.png?v=15',
  '/assets/icons/apple-touch-icon.png?v=15',
  '/assets/icons/favicon-64.png?v=15',
  '/assets/icons/favicon-32.png?v=15'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() =>
        caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
        })
      )
  );
});
