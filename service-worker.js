const CACHE = 'lv-days-v7';
const FILES = ['./','./index.html','./app.js','./cloud.js','./config.js','./manifest.json','./icon-192.png','./icon-512.png','./oswald-cyrillic-500-normal.woff2','./oswald-latin-500-normal.woff2','./oswald-cyrillic-700-normal.woff2','./oswald-latin-700-normal.woff2','./pt-sans-cyrillic-400-normal.woff2','./pt-sans-latin-400-normal.woff2','./pt-sans-cyrillic-700-normal.woff2','./pt-sans-latin-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('lv-days-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Сначала сеть (чтобы обновления приходили сразу), через 3 секунды или без сети — сохранённая копия.
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const net = fetch(e.request, { cache: 'no-cache' }).then(async r => { if(r.ok) await (await caches.open(CACHE)).put(e.request, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const saved = await caches.match(e.request, { ignoreSearch: true });
    if(!saved) return net;
    return Promise.race([net.then(r => r.ok ? r : saved, () => saved), new Promise(r => setTimeout(() => r(saved), 3000))]);
  })());
});
