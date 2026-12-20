// שומר עותק של האפליקציה כדי שתיפתח מהר וגם בלי אינטרנט.
// אחרי כל שינוי בקוד: להעלות את המספר כדי שהטלפון יקבל את הגרסה החדשה.
const CACHE = 'dance-v8';
const SHELL = ['./', 'index.html', 'js/app.js?v=8', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// קודם מהרשת (כדי לקבל עדכונים), ואם אין רשת — מהעותק השמור.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // שירים נטענים בחלקים (Range) ולא נשמרים בעותק, כדי לא למלא את הטלפון
  if (e.request.headers.has('range') || e.request.url.includes('/music/')) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
