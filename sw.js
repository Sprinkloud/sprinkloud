/* Avisos del bosque (16-dic-2026): este service worker solo muestra las notificaciones y abre el bosque al tocarlas.
   No guarda nada en caché ni intercepta pedidos (sin `fetch`): así una versión nueva de la app nunca queda atrapada.
   El texto llega cifrado desde la función de Vercel del sitio (página_Sprinkloud/api/avisos.js). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { texto: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'El bosque de Sprinkloud', {
    body: d.texto || '¡Te esperamos en el bosque!',
    icon: 'assets/icono-osito-192.png',
    tag: 'bosque', renotify: true, lang: 'es', data: { etiqueta: d.etiqueta || '' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  // si el bosque ya está abierto, se trae al frente; si no, se abre (la clave del alumno está guardada en el celular)
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ventanas => {
    const abierta = ventanas.find(v => v.url.startsWith(self.registration.scope));
    return abierta ? abierta.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
