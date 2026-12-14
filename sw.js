/* Service worker do site walterfr.com.br — cache das páginas e dos arquivos da marca, com fallback offline para a página inicial. */
// Ao mudar a lista CORE ou este arquivo, troque o número da versão.
const CACHE = 'walterfr-v3';
const CORE = [
  '/',
  '/index.html',
  '/links/',
  '/links/index.html',
  '/prof/',
  '/prof/index.html',
  '/producao/',
  '/producao/index.html',
  '/apoie/',
  '/apoie/index.html',
  '/404.html',
  '/manifest.webmanifest',
  '/assets/marca/marca.css',
  '/assets/marca/favicon.svg',
  '/assets/marca/apple-touch-icon.png',
  '/assets/marca/icone-192.png',
  '/assets/marca/icone-512.png',
  '/assets/marca/icone-maskable-512.png',
  '/assets/marca/previa-compartilhamento.jpg',
  '/assets/marca/pix-qr.png',
  '/assets/marca/logo-assinatura-horizontal-fundo-escuro.svg'
];

// Outros sites publicados no mesmo domínio (como a revista em /RCEH/) ficam fora do cache.
const FORA = ['/RCEH'];

// Fontes do Google, guardadas para o site manter a tipografia sem internet.
const FONTES = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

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

function guardar(request, response) {
  if (response && (response.ok || response.type === 'opaque')) {
    const copy = response.clone();
    caches.open(CACHE).then((cache) => cache.put(request, copy));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const proprio = url.origin === self.location.origin;
  if (!proprio && !FONTES.includes(url.origin)) return;
  if (proprio && FORA.some((prefixo) => url.pathname.startsWith(prefixo))) return;

  // Páginas: rede primeiro, com cache como reserva.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => guardar(request, response))
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/index.html')))
    );
    return;
  }

  // Arquivos (CSS, imagens, scripts, fontes): entrega o que está guardado
  // e busca a versão nova em segundo plano, para a próxima visita.
  event.respondWith(
    caches.match(request).then((cached) => {
      const rede = fetch(request).then((response) => guardar(request, response));
      if (cached) {
        event.waitUntil(rede.catch(() => {}));
        return cached;
      }
      return rede;
    })
  );
});
