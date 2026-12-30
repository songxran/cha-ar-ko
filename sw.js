/* เก็บเฉพาะหน้าจอของแอปไว้เปิดตอนเน็ตหลุด ไม่เก็บข้อมูลร้าน */
const CACHE = 'arko-64a539084b';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('arko-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  /* ใช้ของใหม่จากเน็ตก่อนเสมอ เน็ตหลุดค่อยใช้ของที่เก็บไว้ */
  e.respondWith(fetch(r).catch(() => caches.match(r.mode === 'navigate' ? './' : r).then(m => m || Response.error())));
});
