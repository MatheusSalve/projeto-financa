const CACHE_NAME = 'controle-financeiro-2027-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/src/css/styles.css',
  '/src/js/main.js',
  '/src/js/app.js',
  '/src/js/platform.js',
  '/src/js/modules/logic.js',
  '/src/js/modules/render.js',
  '/src/js/modules/state.js',
  '/src/js/modules/theme.js',
  '/src/js/modules/ui.js',
  '/src/js/modules/utils.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});
