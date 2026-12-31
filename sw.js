// Mở được cả khi mất mạng. Có mạng thì luôn lấy bản mới trước.
const KHO = 'rap-2', TEP = ['./', 'rap.css', 'rap.js', 'link.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'chu/hep-900.woff2', 'chu/archivo-500.woff2', 'chu/archivo-700.woff2']
self.addEventListener('install', e => e.waitUntil(caches.open(KHO).then(k => k.addAll(TEP.map(t => new Request(t, { cache: 'no-cache' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ds => Promise.all(ds.filter(k => k.startsWith('rap-') && k !== KHO).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const y = e.request, u = new URL(y.url)
  if (u.origin !== location.origin) return
  // Android: bấm Chia sẻ ở trang phim rồi chọn Rạp. Link đi thẳng vào máy, không gửi lên mạng
  if (y.method === 'POST' && u.pathname.endsWith('/nhan')) return e.respondWith(y.formData().then(f => {
    const chu = [f.get('link'), f.get('chu'), f.get('ten')].filter(Boolean).join(' '), p = new URLSearchParams({ link: chu, ten: '' })
    if (f.get('ten')) p.set('trang', f.get('ten'))
    return Response.redirect(new URL('./#' + p, self.registration.scope), 303)
  }))
  if (y.method !== 'GET' || y.headers.has('range')) return
  e.respondWith((async () => {
    const k = await caches.open(KHO), cat = () => k.match(y, { ignoreSearch: true })
    try {
      const cho = new Promise((_, h) => setTimeout(h, 3500, new Error('chậm')))
      const r = await Promise.race([fetch(y.url, { cache: 'no-cache', credentials: 'same-origin' }), cho])
      if (r.ok && r.type === 'basic') k.put(y, r.clone())
      return r
    } catch (loi) { const c = await cat() || (y.mode === 'navigate' && await k.match('./')); if (c) return c; throw loi }
  })())
})
