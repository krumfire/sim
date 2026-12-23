/* KFD Sim Monitor offline cache */
importScripts('js/version.js');
const V = 'kfdsim-' + self.KFD_VERSION;
const FILES = ['./', 'index.html', 'js/app.js', 'js/ecg.js', 'js/extras.js', 'js/version.js', 'js/student.js', 'js/channels.js', 'js/keys15.js', 'scenarios/practice.js', 'js/practice.js', 'js/study.js', 'js/proto-titles.js', 'js/proto.js', 'js/teach.js', 'scenarios/all.js', 'vendor/peerjs.min.js', 'manifest.webmanifest',
  'manifest.webmanifest?v=2', 'icons/kfdsim-48.png', 'icons/kfdsim-96.png', 'icons/kfdsim-144.png', 'icons/kfdsim-192.png', 'icons/kfdsim-256.png', 'icons/kfdsim-512.png', 'icons/kfdsim-apple-180.png', 'icons/kfdsim-fav-32.png', 'icons/kfdsim-fav-64.png', 'icons/kfd-logo.png', 'icons/kfd-patch-hd.png', 'icons/kfdsim-maskable-512.png'];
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
