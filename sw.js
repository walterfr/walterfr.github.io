/* Service worker do site walterfr.com.br — cache das páginas e dos arquivos da marca, com fallback offline para a página inicial. */
const CACHE = 'walterfr-v1';
const CORE = [
  '/',
  '/index.html',
  '/links/',
  '/links/index.html',
  '/prof/',
  '/prof/index.html',
  '/producao/',
  '/producao/index.html',
  '/404.html',
  '/manifest.webmanifest',
  '/assets/marca/marca.css',
  '/assets/marca/favicon.svg',
  '/assets/marca/apple-touch-icon.png',
  '/assets/marca/previa-compartilhamento.jpg',
  '/assets/marca/logo-assinatura-horizontal-fundo-escuro.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Páginas: rede primeiro, com cache como reserva.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/index.html')))
    );
    return;
  }

  // Arquivos do próprio site: cache primeiro, com rede como reserva.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
