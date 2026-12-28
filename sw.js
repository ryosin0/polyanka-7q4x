/* Сначала свежая версия из сети, без интернета: сохранённая. */
const CACHE = 'polyanka', FILES = ['./', 'index.html', 'art.js', 'levels.js', 'levels2.js', 'levels3.js', 'levels4.js', 'levels5.js', 'levels6.js', 'stage3d.js', 'game.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png',
  ...['place-shell', 'place-stump', 'place-lamp', 'place-pot', 'who-slip', 'who-vesper', 'who-root', 'who-th', 'who-hum', 'who-pim', 'islet',
    'place-lighthouse', 'place-lighthouse-on', 'place-hotel', 'place-harbour', 'who-wick', 'who-weevil', 'who-brine', 'who-fennel', 'who-gloam', 'who-twig',
    'place-museum', 'place-hall', 'place-deep', 'place-island', 'who-ardea', 'who-barty', 'who-twins', 'who-ammon', 'who-scales', 'who-ida',
    'place-platform', 'place-dining', 'place-luggage', 'place-terminus', 'place-terminus-on', 'who-cinder', 'who-bernard', 'who-prickett', 'who-bloom', 'who-inkwell', 'who-velour', 'who-flitter',
    'place-box', 'who-gloria', 'who-again', 'who-elsewhere', 'who-lumen', 'who-pins', 'who-footnote'].map(n => `img/${n}.webp`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const own = new URL(e.request.url).origin === location.origin;
  e.respondWith((own ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request)).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: own }).then(r => r || Response.error())));
});
