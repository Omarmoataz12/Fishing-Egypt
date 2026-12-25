/* صيد مصر — service worker
   بيخزن الموقع كامل على الجهاز عشان يفتح من غير نت.
   لو غيّرت أي ملف، غيّر رقم النسخة تحت عشان التحديث يوصل للناس. */
const CACHE = 'samak-misr-v3';
const ASSETS = [
  './',
  'index.html',
  'download.html',
  'style.css',
  'app.js',
  'fishid.js',
  'fish-data.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-512-maskable.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // طلبات التعرف على السمكة بتروح للـ API مباشرة، مفيش تخزين
  if (url.origin !== self.location.origin) return;

  // ملف التطبيق: الكاش الأول، وبعد أول تحميل بيبقى متاح من غير نت
  if (/\.apk$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) =>
        cached || fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
      )
    );
    return;
  }

  // صفحات: نجرب الشبكة الأول ونرجع للكاش لو النت وقع
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
    );
    return;
  }

  // ملفات ثابتة: الكاش الأول وبعدين نحدّث في الخلفية
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

