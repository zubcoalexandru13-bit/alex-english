// Сначала сеть, без интернета — из кэша. Префикс alex- не пересекается с другими приложениями.
const CACHE = 'alex-v2';
const FILES = ['./', 'index.html', 'styles.css', 'content.js', 'course1.js', 'course2.js', 'course3.js', 'course4.js', 'course5.js', 'course6.js', 'course7.js', 'core.js', 'speech.js', 'exercises.js', 'game-pairs.js', 'app.js', 'config.js', 'cloud.js', 'manifest.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('alex-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((x) => x.put(e.request, c))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
