/**
 * Exercise actual DOM listeners in a production build. Input is dispatched
 * at an animation boundary; wait for CT draw, 3D composition and grip update,
 * then for the next rAF. This is not a display-panel latency measurement.
 * Run against vite preview, not a dev/HMR server.
 */
import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const args = process.argv.slice(2)
const root = args.find((a) => a.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const mode = args.includes('--swiftshader') ? 'swiftshader' : args.includes('--native') ? 'native' : 'cpu'
const dataset = args.find((a) => a.startsWith('--dataset='))?.slice(10) ?? 'thorax'
assert.match(dataset, /^[a-z0-9_-]+$/)
const study = JSON.parse(await readFile('src/data/datasets/' + dataset + '.json', 'utf8'))
const t2 = args.includes('--t2')
assert.ok(!t2 || study.modality === 'MRI', '--t2 requires a paired MRI atlas')
const modality = study.modality === 'MRI' ? (t2 ? 'MRI T2' : 'MRI T1') : 'CT'
const launch =
  mode === 'swiftshader'
    ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
    : mode === 'cpu'
      ? ['--disable-gpu']
      : []
const browser = await chromium.launch({ args: ['--no-sandbox', ...launch] })
const viewport = { width: 1366, height: 768 }
const page = await browser.newPage({ viewport })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('response', (r) => {
  if (r.status() >= 400) errors.push([r.status(), r.url()])
})
const round = (n) => Number(n.toFixed(2))
const stats = (values) => {
  const sorted = values.slice().sort((a, b) => a - b)
  const at = (q) => round(sorted[Math.ceil(sorted.length * q) - 1])
  return { median: at(0.5), p95: at(0.95), max: at(1), atLeast50ms: sorted.filter((n) => n >= 50).length }
}
const result = {
  root,
  dataset,
  modality,
  mode,
  viewport,
  browser: browser.version(),
  measuredUTC: new Date().toISOString(),
}
try {
  await page.goto(root, { waitUntil: 'domcontentloaded', timeout: 90000 })
  const ready = '.app[data-ready=yes][data-quality=full] '
  const waitHandle = () => page.waitForSelector(ready + '[data-handle=slide]', { timeout: 90000 })
  await waitHandle()
  result.homeToFullMs = await page.evaluate(() => Math.round(performance.now()))
  result.renderer = (await page.locator('.cpu-model').count()) ? 'CPU depth + Canvas 2D' : 'WebGL 2'
  await page.waitForFunction(
    () => document.querySelector('.app').dataset.offline !== 'preparing',
    undefined,
    { timeout: 90000 },
  )
  await page.evaluate(() => document.fonts.ready)
  if (dataset !== 'thorax') {
    await page.locator('#dataset').click()
    const start = await page.evaluate(() => performance.now())
    await page.locator('#dataset-' + dataset).click()
    await page.waitForSelector(ready + '.scan[data-drawn="' + study.initialPoint[2] + '"]', {
      timeout: 90000,
    })
    await waitHandle()
    result.switchToFullMs = await page.evaluate((start) => Math.round(performance.now() - start), start)
  } else result.loadToFullMs = result.homeToFullMs
  for (const kind of ['wheel', 'drag']) {
    await page.keyboard.press('r')
    if (t2) await page.locator('#series-1').click()
    await page.waitForSelector(
      ready + '.scan[data-modality="' + modality + '"][data-drawn="' + study.initialPoint[2] + '"]',
    )
    const handle = page.locator('[data-handle=slide]')
    const r = await handle.boundingBox()
    const x = Math.round(r.x + r.width / 2),
      y = Math.round(r.y + r.height / 2)
    if (kind === 'drag') {
      await page.mouse.move(x, y)
      await page.mouse.down()
    }
    const samples = await page.evaluate(
      async ({ kind, x, y }) => {
        const raf = () => new Promise((resolve) => requestAnimationFrame(() => resolve(performance.now())))
        const img = document.querySelector('.scan'),
          model = document.querySelector('.cpu-model'),
          slider = document.querySelector('#slice')
        const grip = document.querySelector('[data-handle=slide]')
        const out = []
        // The first 8 updates warm both renderers. Then use 80 measured steps.
        await raf()
        await raf()
        for (let i = 0; i < 88; i++) {
          const step = i % 40,
            delta = step < 20 ? 1 : -1,
            offset = step < 20 ? step + 1 : 39 - step
          const previous = img.dataset.drawn,
            top = grip.style.top
          const event =
            kind === 'wheel'
              ? new WheelEvent('wheel', { deltaY: delta * 90, bubbles: true, cancelable: true })
              : new PointerEvent('pointermove', {
                  bubbles: true,
                  buttons: 1,
                  pointerId: 1,
                  pointerType: 'mouse',
                  isPrimary: true,
                  clientX: x,
                  clientY: y - 3 * offset,
                })
          const target = kind === 'wheel' ? img.parentElement : grip
          let observer, timer
          const failure = new Promise((_, reject) => {
            timer = setTimeout(() => reject(Error('No synchronized frame')), 6000)
          })
          const observed = new Promise((resolve) => {
            observer = new MutationObserver(() => {
              const k = img.dataset.drawn
              if (
                k !== previous &&
                k === img.dataset.index &&
                Number(k) + 1 === Number(slider.value) &&
                grip.style.top !== top &&
                (!model || model.dataset.composed === k)
              ) {
                observer.disconnect()
                resolve(performance.now())
              }
            })
            observer.observe(img, { attributes: true })
            observer.observe(grip, { attributes: true })
            if (model) observer.observe(model, { attributes: true })
          })
          const start = performance.now()
          target.dispatchEvent(event)
          const drawn = await Promise.race([observed, failure])
          clearTimeout(timer)
          const boundary = await raf()
          if (i >= 8)
            out.push({ index: Number(img.dataset.drawn), commit: drawn - start, elapsed: boundary - start })
        }
        return out
      },
      { kind, x, y },
    )
    if (kind === 'drag') await page.mouse.up()
    assert.equal(samples.length, 80)
    result[kind] = {
      synchronizedUpdates: samples.length,
      commitMs: stats(samples.map((s) => s.commit)),
      throughNextRafMs: stats(samples.map((s) => s.elapsed)),
      updatesPerSecond: round((1000 * samples.length) / samples.reduce((a, s) => a + s.elapsed, 0)),
      minIndex: Math.min(...samples.map((s) => s.index)),
      maxIndex: Math.max(...samples.map((s) => s.index)),
    }
  }
  assert.deepEqual(errors, [])
  console.log(JSON.stringify(result, null, 2))
  if (args.includes('--save')) {
    const prefix = new URL(root).hostname.endsWith('.github.io') ? 'bench-live-' : 'bench-'
    const suffix = dataset === 'thorax' ? '' : '-' + dataset + (t2 ? '-t2' : '')
    await writeFile('docs/qa/' + prefix + mode + suffix + '.json', JSON.stringify(result, null, 2) + '\n')
  }
  if (args.includes('--strict'))
    for (const kind of ['drag', 'wheel'])
      assert.ok(result[kind].throughNextRafMs.p95 < 50, kind + ' p95 >=50 ms')
} finally {
  await browser.close()
}
