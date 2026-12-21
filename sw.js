// Offline-first service worker. Bump VERSION on each release to refresh the cache.
const VERSION = 'bt-v8';
const SHELL = ['./', 'index.html', 'assets/app.js', 'assets/app.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (r.mode === 'navigate') {            // page: network first, cached shell when offline
    e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(VERSION).then(k => k.put('index.html', c)); return x; }).catch(() => caches.match('index.html')));
    return;
  }
  if (u.origin === location.origin || u.hostname.endsWith('gstatic.com') || u.hostname.endsWith('googleapis.com')) {
    e.respondWith(caches.match(r).then(hit => {   // cache first, refresh in background
      const net = fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(VERSION).then(k => k.put(r, c)); } return x; }).catch(() => hit);
      return hit || net;
    }));
  }
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(l => l.length ? l[0].focus() : self.clients.openWindow('./')));
});
