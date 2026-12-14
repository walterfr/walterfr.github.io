// Registra o service worker do PWA (walterfr.com.br).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {
      /* Sem service worker, o site continua funcionando normalmente. */
    });
  });
}
