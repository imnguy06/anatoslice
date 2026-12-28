/* self.BUILD is injected from final dist files. Only shipped GET URLs are eligible. */
const { version, core, optional, bytes, initialCT } = self.BUILD
const scope = self.registration.scope
const id = 'anatoslice:' + scope + ':'
const key = id + version
const absolute = (path) => new URL(path, scope).href
const shipped = new Set([...core, ...optional].map(absolute))
const request = (path) =>
  new Request(absolute(path), {
    cache: path.startsWith('assets/') || /\.[0-9a-f]{10}\./.test(path) ? 'force-cache' : 'reload',
  })
// A new tab is not yet controlled during the first install. Give it a branch of
// the one public CT stream, not the install promise or a partially written cache.
let flight
async function storeCT(cache, response) {
  if (response.status !== 200 || response.type !== 'basic') throw Error('CT unavailable')
  const data = await response.clone().arrayBuffer()
  const raw = data.byteLength === initialCT.rawBytes
  const sha = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
  const hash = Array.from(sha, (b) => b.toString(16).padStart(2, '0')).join('')
  if ((!raw && data.byteLength !== initialCT.bytes) || hash !== (raw ? initialCT.rawSha256 : initialCT.sha256))
    throw Error('Invalid offline CT')
  await cache.put(absolute(initialCT.url), response.clone())
}
async function install(cache) {
  if (!initialCT) return cache.addAll(core.map(request))
  const rest = cache.addAll(core.filter((path) => path !== initialCT.url).map(request))
  const ct = (flight = fetch(request(initialCT.url)))
  try {
    const results = await Promise.allSettled([rest, ct.then((response) => storeCT(cache, response))])
    const error = results.find((r) => r.status === 'rejected')
    if (error) {
      await caches.delete(key)
      throw error.reason
    }
  } finally {
    flight = undefined
    ct.then((res) => res.body?.cancel()).catch(() => {})
  }
}
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(key).then(install))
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
  const msg = event.data
  if (msg?.type === 'opening-ct' && event.ports[0]) {
    const port = event.ports[0]
    if (
      !initialCT ||
      msg.url !== absolute(initialCT.url) ||
      msg.sha256 !== initialCT.sha256 ||
      event.source?.type !== 'window' ||
      !event.source.url.startsWith(scope)
    ) {
      port.postMessage(null)
      return
    }
    event.waitUntil(
      (async () => {
        try {
          port.postMessage('accepted')
          const response = flight
            ? (await flight).clone()
            : await (await caches.open(key)).match(msg.url)
          if (!response?.body || response.status !== 200) throw Error('No CT stream')
          port.postMessage(response.body, [response.body])
        } catch {
          // Includes browsers without transferable streams. The page can still fetch normally.
          port.postMessage(null)
        }
      })(),
    )
    return
  }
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
