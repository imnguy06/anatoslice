/** A test-only HTTP gate in front of the unchanged Pages build. No fetch,
 * atlas, mask or renderer mocks: withhold bytes from one real NIfTI request. */
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { preview } from 'vite'
import { chromium } from 'playwright'
import sharp from 'sharp'

const dir = '.cache/cs3d/stream'
await mkdir(dir, { recursive: true })
const base = '/anatoslice/'
const { ct } = JSON.parse(await readFile('dist/volumes/thorax/manifest.json', 'utf8'))
const body = await readFile('dist/' + ct.url)
assert.equal(createHash('sha256').update(body).digest('hex'), ct.sha256)
const port = 4296
const request = base + ct.url
const streams = []
const server = await preview({
  configFile: false,
  base,
  logLevel: 'error',
  preview: { host: '127.0.0.1', port, strictPort: true },
  plugins: [
    {
      name: 'test-http-gate',
      configurePreviewServer(s) {
        s.middlewares.use((req, res, next) => {
          if (req.url !== request) return next()
          res.writeHead(200, {
            'content-type': 'application/gzip',
            'content-length': body.length,
            'cache-control': 'no-store',
          })
          res.flushHeaders()
          let offset = 0
          const stream = {
            aborted: false,
            send(n) {
              const end = Math.round(body.length * n)
              res.write(body.subarray(offset, end))
              offset = end
              if (n === 1) res.end()
              return offset
            },
          }
          streams.push(stream)
          res.on('close', () => {
            stream.aborted = !res.writableFinished
          })
        })
      },
    },
  ],
})
const browser = await chromium.launch({
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  serviceWorkers: 'block',
})
page.setDefaultTimeout(60000)
const errors = []
let testingLoss = false
const log = {
  chromium: browser.version(),
  timeUTC: new Date().toISOString(),
  ct: ct.url,
  total: body.length,
  steps: [],
  expectedContextLossWarnings: [],
  errors,
}
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (testingLoss && m.type() === 'warning' && /WebGL context lost/i.test(m.text())) {
    log.expectedContextLossWarnings.push(m.text().split('\n')[0])
    return
  }
  if (m.type() === 'error' || (m.type() === 'warning' && /Cornerstone|WebGL:|vtk\.js/.test(m.text())))
    errors.push(m.text().slice(0, 350))
})
await page.addInitScript(() => {
  localStorage.setItem('anato.v1.renderer', '"gpu"')
  const g = WebGL2RenderingContext.prototype,
    upload = g.texSubImage3D
  window.uploads = []
  window.gridContexts = new Set()
  g.texSubImage3D = function (...args) {
    const [, , , y, z, w, h, depth] = args
    if (w > 4 && h > 4 && depth > 1) {
      window.currentGridContext = this
      window.gridContexts.add(this)
    }
    if (w === 237 && h === 191 && y === 0) window.uploads.push({ start: z, depth })
    return upload.apply(this, args)
  }
})
const scan = page.locator('.scan')
const wait = async (selector) => page.locator(selector).first().waitFor({ state: 'visible' })
const click = async (selector) => page.locator(selector).first().click()
const step = async (name, bytes) => {
  const { png, ...meta } = await scan.evaluate((c) => ({
    slices: +c.dataset.slices,
    quality: c.dataset.quality,
    drawn: c.dataset.drawn,
    selected: c.dataset.highlight,
    engine: c.dataset.engine,
    png: c.toDataURL(),
  }))
  const image = Buffer.from(png.split(',')[1], 'base64')
  const hash = createHash('sha256').update(image).digest('hex')
  const row = { name, bytes, ...meta, hash }
  log.steps.push(row)
  console.log(row.name, bytes, meta.slices, meta.quality, hash.slice(0, 10))
  assert.equal(meta.engine, 'cornerstone')
  assert.equal(meta.drawn, '114')
  assert.equal(meta.selected, '8')
  await writeFile(dir + '/' + name + '.png', image)
  return image
}
try {
  await page.goto('http://127.0.0.1:' + port + base, { waitUntil: 'domcontentloaded' })
  const low = '.scan[data-engine=cornerstone][data-slices="0"][data-drawn="114"]'
  await wait(low)
  await wait('[data-handle=slide]')
  assert.equal(streams.length, 1)
  const preview = await step('00-preview', 0)
  const first = streams[0].send(0.2)
  await page.waitForFunction(() => Number(document.querySelector('.scan')?.dataset.slices) > 15)
  const early = await step('01-before-target', first)
  assert.ok(log.steps.at(-1).slices < 114)
  assert.deepEqual(early, preview, 'an unverified region must retain its preview')
  const second = streams[0].send(0.8)
  await page.waitForFunction(() => Number(document.querySelector('.scan')?.dataset.slices) > 130)
  const partial = await step('02-after-target', second)
  assert.ok(log.steps.at(-1).slices < 211)
  assert.equal(log.steps.at(-1).quality, 'low')
  assert.ok(!partial.equals(early), 'verified native voxels must appear before the HTTP response ends')
  streams[0].send(1)
  await wait('.scan[data-slices="211"][data-quality=full]')
  const final = await step('03-complete', body.length)
  const inside = async (image) =>
    sharp(image).extract({ left: 42, top: 185, width: 370, height: 277 }).removeAlpha().raw().toBuffer()
  const [a, b] = await Promise.all([inside(partial), inside(final)])
  log.partialDifferenceBytes = a.reduce((n, x, i) => n + (x !== b[i]), 0)
  assert.equal(log.partialDifferenceBytes, 0, 'verified native ROI differs from final image')
  log.uploads = await page.evaluate(() => window.uploads)
  assert.ok(
    log.uploads.some((entry) => entry.start > 0 && entry.depth < 211),
    'no sub-volume GPU update',
  )
  // Start a second real transfer and switch lessons without finishing it.
  await page.reload({ waitUntil: 'domcontentloaded' })
  await wait(low)
  await wait('[data-handle=slide]')
  assert.equal(streams.length, 2)
  streams[1].send(0.15)
  await page.waitForFunction(() => Number(document.querySelector('.scan')?.dataset.slices) > 8)
  await click('#dataset')
  await click('#dataset-abdomen')
  await wait('.scan[data-quality=full][data-engine=cornerstone]')
  await wait('[data-handle=slide]')
  await page.keyboard.press('ArrowUp')
  await page.waitForFunction(() => {
    const c = document.querySelector('.scan')
    return c.dataset.drawn === c.dataset.index && c.dataset.grids === '2'
  })
  log.aborted = streams[1].aborted
  assert.ok(log.aborted, 'abandoned response not closed')
  log.gridsAfterSwitch = Number(await scan.getAttribute('data-grids'))
  log.runtime = await page.evaluate(() =>
    [...document.querySelectorAll('canvas[data-engine]')].map((c) => c.dataset.viewport),
  )
  assert.equal(await page.locator('.cpu-model').count(), 0)
  await click('#mpr')
  const fourTiles = () =>
    page.waitForFunction(() => {
      const views = [...document.querySelectorAll('canvas[data-engine=cornerstone]')]
      return (
        views.length === 4 &&
        views.filter((c) => c.dataset.viewport === 'orthographic' && c.dataset.drawn === c.dataset.index)
          .length === 3 &&
        views.some(
          (c) =>
            c.dataset.viewport === 'volume3d' &&
            c.dataset.composed === String(+document.querySelector('#slice').value - 1),
        )
      )
    })
  await fourTiles()
  log.gridContextsThroughLessonSwitch = await page.evaluate(() => window.gridContexts.size)
  assert.equal(log.gridContextsThroughLessonSwitch, 1)
  log.planes = await page.evaluate(() =>
    [...document.querySelectorAll('canvas[data-engine=cornerstone]')].map(
      (c) => c.dataset.axis || c.dataset.viewport,
    ),
  )
  assert.deepEqual([...log.planes].sort(), ['axial', 'coronal', 'sagittal', 'volume3d'])
  // Lose the real shared grid context, not a scratch canvas or fake event.
  testingLoss = true
  log.attributes = await page.evaluate(() => {
    const gl = window.currentGridContext,
      attributes = gl.getContextAttributes()
    gl.getExtension('WEBGL_lose_context').loseContext()
    return attributes
  })
  await wait('.cpu-model[data-composed]')
  await wait('[data-pane=axial] .scan[data-drawn]')
  const original = await page.locator('#slice').inputValue()
  await page.keyboard.press('ArrowUp')
  await page.waitForFunction((old) => {
    const index = document.querySelector('#slice').value
    return (
      index !== old &&
      document.querySelector('.cpu-model')?.dataset.composed === String(+index - 1) &&
      [...document.querySelectorAll('.scan')].every((c) => c.dataset.drawn === c.dataset.index)
    )
  }, original)
  log.cpuAfterLoss = await page.locator('#slice').inputValue()
  testingLoss = false
  await click('#settings')
  await click('#render-gpu')
  await page.keyboard.press('Escape')
  await fourTiles()
  log.resumed = await page.locator('#slice').inputValue()
  assert.equal(log.cpuAfterLoss, log.resumed)
  assert.deepEqual(errors, [])
  console.log(
    'PASS progressive CT, original mask, native ROI, subvolume uploads, cancellation, cache eviction, context loss and recovery',
  )
} finally {
  await writeFile(dir + '/result.json', JSON.stringify(log, null, 2) + '\n')
  await browser.close()
  server.httpServer.closeAllConnections()
  const closed = once(server.httpServer, 'close')
  server.httpServer.close()
  await closed
}
