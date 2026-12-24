// Offline support: pages load from the network first, and from the cache when offline.
const CACHE = 'noya-v64';
const CORE = ['./', './index.html', './manifest.webmanifest', './og-image.png', './icons/icon-192.png', './icons/icon-512.png', './faq.js', './noya-app.js', './assets/press/mako-article.jpg'];
const LIBS = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com)\//; // styles and fonts, so the site looks right offline too
// both languages of Bootstrap, so switching to Hebrew works offline too
const STYLES = ['', '.rtl'].map(d => `https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap${d}.min.css`);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => Promise.all(STYLES.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.headers.has('range')) return;
  e.respondWith(fetch(e.request).then(res => {
    if ((res.status === 200 && new URL(e.request.url).origin === location.origin) || LIBS.test(e.request.url)) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
