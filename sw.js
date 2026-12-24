// Keeps the app on the device so that it opens without internet.
const NAME = 'panchanga-1.8.3-17'
const fixed = u => /\.(wasm|ttf|tsv|png|svg)$/.test(u.pathname)
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('panchanga-') && k !== NAME).map(k => caches.delete(k)))).then(() => clients.claim())))
// The page tells which files it used
self.addEventListener('message', e => e.waitUntil((async () => {
  const c = await caches.open(NAME)
  for (const u of e.data) if (!await c.match(u)) await c.add(u).catch(() => {})
  for (const k of await c.keys()) if (k.url.endsWith('.wasm') && !e.data.includes(k.url)) await c.delete(k)
})()))
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  e.respondWith((async () => {
    const c = await caches.open(NAME)
    const kept = await c.match(e.request, { ignoreSearch: true })
    if (kept && fixed(u)) return kept
    // The page and its script: the newest when online, the kept copy otherwise
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r } catch (x) { if (kept) return kept; throw x }
  })())
})
