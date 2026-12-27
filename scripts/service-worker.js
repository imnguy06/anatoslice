/* self.BUILD is injected from final dist files. Only shipped GET URLs are eligible. */
const { version, core, optional, bytes } = self.BUILD
const scope = self.registration.scope
const id = 'anatoslice:' + scope + ':'
const key = id + version
const absolute = (path) => new URL(path, scope).href
const shipped = new Set([...core, ...optional].map(absolute))
const request = (path) =>
  new Request(absolute(path), {
    cache: path.startsWith('assets/') || /\.[0-9a-f]{10}\./.test(path) ? 'force-cache' : 'reload',
  })
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(key).then((cache) => cache.addAll(core.map(request))))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(id) && name !== key) await caches.delete(name)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(scope) || req.headers.has('range')) return
  const url = new URL(req.url)
  const home =
    req.mode === 'navigate' &&
    (url.pathname === new URL(scope).pathname || url.pathname === new URL('index.html', scope).pathname)
  const path = home ? absolute('index.html') : req.url
  if (!shipped.has(path)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(key)
      const hit = await cache.match(path)
      // Pages hosts may canonicalize /index.html to / with a 308. A
      // navigation cannot consume a redirected Response from respondWith.
      // Keep the cached, same-origin HTML and its headers, not the redirect.
      if (home && hit?.redirected && hit.type === 'basic' && hit.url === scope)
        return new Response(hit.body, {
          status: hit.status,
          statusText: hit.statusText,
          headers: hit.headers,
        })
      if (hit) return hit
      const res = await fetch(req)
      if (res.status === 200 && res.type === 'basic')
        event.waitUntil(cache.put(path, res.clone()).catch(() => {}))
      return res
    })(),
  )
})
self.addEventListener('message', (event) => {
  if (!['status', 'store'].includes(event.data) || !event.ports[0]) return
  event.waitUntil(
    (async () => {
      const port = event.ports[0]
      try {
        const cache = await caches.open(key)
        const keys = new Set((await cache.keys()).map((req) => req.url))
        const missing = optional.filter((path) => !keys.has(absolute(path)))
        const size = missing.reduce((s, p) => s + bytes[p], 0)
        if (event.data === 'store' && missing.length) {
          // Limit concurrent large fetches. A partial download can be resumed.
          const queue = missing.slice()
          let done = 0
          async function fill() {
            while (queue.length) {
              const path = queue.shift()
              await cache.add(request(path))
              done += bytes[path]
              port.postMessage({ progress: true, done, size })
            }
          }
          await Promise.all([fill(), fill()])
        }
        port.postMessage({
          ready: core.every((path) => keys.has(absolute(path))),
          all: event.data === 'store' || !missing.length,
          size: event.data === 'store' ? 0 : size,
        })
      } catch {
        port.postMessage({ error: true })
      }
    })(),
  )
})
