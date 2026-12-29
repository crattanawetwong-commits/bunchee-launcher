// cache เฉพาะไฟล์ launcher — ไม่ยุ่งกับข้อมูลในแอปจริง (script.google.com)
const CACHE = 'launcher-v1';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
const URLS = FILES.map(f => new URL(f, self.registration.scope).href);

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('launcher-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// เอาจากเน็ตก่อน ถ้าออฟไลน์ค่อยใช้ cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !URLS.includes(e.request.url)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request)));
});
