/** Local, opt-in compatibility check. Never links, creates or deploys a project.
 * Use Node 24 as in the Pages workflow. The tools live outside the app's lockfile.
 * npm install --prefix .cache/cs3d/hosts --no-save --package-lock=false wrangler@4.177.0 @vercel/static-build@41.1.0
 * node scripts/check-static-hosts.mjs
 * The Pages build and repository configuration are not modified.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { rmSync } from 'node:fs'
import { cp, copyFile, mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises'
import { join, dirname, relative, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { setTimeout as wait } from 'node:timers/promises'
import { gunzipSync } from 'node:zlib'
import { chromium } from 'playwright'
import { preview } from 'vite'

const hosts = resolve('.cache/cs3d/hosts')
const require = createRequire(join(hosts, 'package.json'))
const vercel = require('@vercel/static-build')
const version = async (name) =>
  JSON.parse(await readFile(join(hosts, 'node_modules', name, 'package.json'), 'utf8')).version
const report = {
  scope: 'Local only. No project, upload, domain, production change or remote deployment.',
  startedUTC: new Date().toISOString(),
  node: process.version,
  vercelBuilder: await version('@vercel/static-build'),
  wrangler: await version('wrangler'),
  compatibilityDate: '2026-12-17',
  base: '/',
}
const workPath = await mkdtemp(join(tmpdir(), 'anatoslice-static-'))
process.once('exit', () => rmSync(workPath, { recursive: true, force: true }))
const staticDir = join(workPath, '.vercel/output/static')
const dist = join(workPath, 'dist')
const sha = (data) => createHash('sha256').update(data).digest('hex')
const original = sha(await readFile('dist/index.html'))
for (const file of [
  'package.json',
  'package-lock.json',
  '.gitignore',
  'vite.config.ts',
  'tsconfig.json',
  'index.html',
  'src',
  'scripts',
  'public',
  'licenses',
  'tests',
  'docs',
  'LICENSE',
  'NOTICE.md',
  'CREDITS.md',
  'README.md',
]) {
  await cp(file, join(workPath, file), { recursive: true })
}
process.env.VITE_BASE_PATH = '/'
const { output, routes } = await vercel.build({
  workPath,
  repoRootPath: workPath,
  files: {},
  entrypoint: 'package.json',
  config: {
    framework: 'vite',
    zeroConfig: true,
    outputDirectory: 'dist',
    installCommand: 'npm ci --prefer-offline --no-audit --no-fund',
    buildCommand: 'npm run build',
  },
})
const names = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((d) => d.isFile())
  .map((d) => relative(dist, join(d.parentPath, d.name)))
  .sort()
assert.deepEqual(Object.keys(output).sort(), names)
let bytes = 0
for (const name of names) {
  const item = output[name]
  assert.equal(item.type, 'FileFsRef')
  const to = join(staticDir, name)
  await mkdir(dirname(to), { recursive: true })
  await copyFile(item.fsPath, to)
  const data = await readFile(to)
  assert.equal(sha(data), sha(await readFile(join(dist, name))))
  bytes += data.length
}
const config = { version: 3, routes: routes ?? [] }
await writeFile(join(staticDir, '../config.json'), JSON.stringify(config, null, 2) + '\n')
report.rootBuild = {
  files: names.length,
  bytes,
  indexSha256: sha(await readFile(join(dist, 'index.html'))),
  config,
}
console.log('Static files in local Vercel v3 staging:', names.length, bytes, 'bytes')

async function check(root, platform) {
  // Check the response body for every static URL, also with clean URL redirects.
  const decoded = [],
    redirects = []
  for (const name of ['', ...names]) {
    const res = await fetch(new URL(name, root), { signal: AbortSignal.timeout(45000) })
    assert.equal(res.status, 200, platform + ' ' + name + ' HTTP ' + res.status)
    if (res.redirected) redirects.push(name)
    const raw = await readFile(join(dist, name || 'index.html'))
    const remote = sha(new Uint8Array(await res.arrayBuffer()))
    if (sha(raw) !== remote && name.endsWith('.gz')) {
      assert.equal(remote, sha(gunzipSync(raw)), platform + ' ' + name)
      decoded.push(name)
    } else assert.equal(remote, sha(raw), platform + ' ' + name)
  }
  const browser = await chromium.launch({
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 })
  page.setDefaultTimeout(90000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && (!r.url().startsWith(root) || r.method() !== 'GET'))
      errors.push(r.method() + ' ' + r.url())
  })
  await page.addInitScript(() => localStorage.setItem('anato.v1.renderer', '"gpu"'))
  const ready = '.app[data-quality=full][data-ready=yes] .scan[data-engine=cornerstone][data-drawn="114"]'
  try {
    await page.goto(root, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector(ready)
    await page.waitForSelector('[data-offline=atlas], [data-offline=all]')
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
    const cachedHome = await page.evaluate(async () => {
      const hit = await caches.match(new URL('index.html', location.href))
      return hit ? { redirected: hit.redirected, type: hit.type, url: hit.url } : null
    })
    assert.ok(cachedHome)
    console.log(platform, 'cached index.html', cachedHome)
    await page.click('#mpr')
    await page.waitForFunction(
      () => document.querySelectorAll('canvas[data-engine=cornerstone]').length === 4,
    )
    await page.keyboard.press('PageUp')
    await page.waitForFunction(() => {
      const index = String(+document.querySelector('#slice').value - 1)
      return (
        index !== '114' &&
        document.querySelector('[data-pane=axial] .scan').dataset.drawn === index &&
        document.querySelector('.stage3 canvas')?.dataset.composed === index
      )
    })
    const views = await page.evaluate(() =>
      [...document.querySelectorAll('canvas[data-engine]')].map((c) => c.dataset.axis || c.dataset.viewport),
    )
    assert.deepEqual([...views].sort(), ['axial', 'coronal', 'sagittal', 'volume3d'])
    await page.context().setOffline(true)
    const home = await page.reload({ waitUntil: 'domcontentloaded' })
    assert.equal(home.status(), 200)
    assert.ok(home.fromServiceWorker())
    await page.waitForSelector(ready)
    await page.waitForSelector('.stage3 canvas[data-composed="114"]')
    assert.deepEqual(errors, [])
    console.log('PASS', platform, names.length + 1, 'HTTP bodies, MPR scroll, offline CT')
    return {
      platform,
      root,
      urls: names.length + 1,
      redirects,
      decoded,
      cachedHome,
      offlineHomeFromSW: home.fromServiceWorker(),
      chromium: browser.version(),
      views,
      linkedScroll: true,
      offlineCT: true,
      errors,
    }
  } finally {
    await browser.close()
  }
}

const v = await preview({
  root: workPath,
  configFile: false,
  base: '/',
  logLevel: 'error',
  build: { outDir: staticDir },
  preview: { host: '127.0.0.1', port: 4297, strictPort: true },
})
try {
  report.vercel = await check('http://127.0.0.1:4297/', 'Vercel static builder output served by Vite preview')
} finally {
  v.httpServer.closeAllConnections()
  await new Promise((resolve) => v.httpServer.close(resolve))
}
const root = 'http://127.0.0.1:4298/'
const wrangler = spawn(
  process.execPath,
  [
    join(hosts, 'node_modules/wrangler/bin/wrangler.js'),
    'pages',
    'dev',
    dist,
    '--ip',
    '127.0.0.1',
    '--port',
    '4298',
    '--compatibility-date=' + report.compatibilityDate,
    '--log-level',
    'warn',
    '--show-interactive-dev-session=false',
  ],
  {
    stdio: ['ignore', 'pipe', 'pipe'],
    cwd: workPath,
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_LOG_PATH: join(workPath, '.wrangler') },
  },
)
let logged = 0
for (const pipe of [wrangler.stdout, wrangler.stderr]) {
  pipe.on('data', (data) => {
    if (logged < 12000) process.stderr.write(data.subarray(0, 12000 - logged))
    logged += data.length
    if (logged > 1000000) wrangler.kill('SIGTERM')
  })
}
const exit = once(wrangler, 'close')
try {
  for (let n = 0; ; n++) {
    assert.equal(wrangler.exitCode, null, 'Wrangler stopped')
    assert.ok(n < 100, 'Wrangler not ready')
    if (
      await fetch(root, { signal: AbortSignal.timeout(5000) })
        .then(async (r) => {
          await r.arrayBuffer()
          return r.ok
        })
        .catch(() => false)
    )
      break
    await wait(150)
  }
  report.cloudflare = await check(root, 'Cloudflare Wrangler Pages dev')
} finally {
  wrangler.kill('SIGTERM')
  await exit
}
assert.equal(sha(await readFile('dist/index.html')), original)
report.unchangedPagesIndex = original
report.endedUTC = new Date().toISOString()
await writeFile(join(hosts, 'local.json'), JSON.stringify(report, null, 2) + '\n')
