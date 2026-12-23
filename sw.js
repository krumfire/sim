/* KFD Sim Monitor offline cache */
importScripts('js/version.js');
const V = 'kfdsim-' + self.KFD_VERSION;
const FILES = ['./', 'index.html', 'js/app.js', 'js/ecg.js', 'js/extras.js', 'js/version.js', 'js/student.js', 'js/channels.js', 'js/keys15.js', 'scenarios/practice.js', 'js/practice.js', 'js/study.js', 'js/proto-titles.js', 'js/proto.js', 'js/teach.js', 'scenarios/all.js', 'vendor/peerjs.min.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png', 'icons/favicon.png', 'icons/favicon-32.png', 'icons/kfd-logo.png', 'icons/kfd-patch-hd.png', 'icons/maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => {
    const net = fetch(e.request).then(res => { if (res && res.ok) caches.open(V).then(c => c.put(e.request, res.clone())); return res; }).catch(() => r);
    return r || net;
  }));
});
