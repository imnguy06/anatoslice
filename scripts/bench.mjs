/**
 * Exercise actual DOM listeners in a production build. Input is dispatched
 * at an animation boundary; wait for image draw, 3D composition and grip update,
 * then for the next rAF. This is not a display-panel latency measurement.
 * Run against vite preview, not a dev/HMR server.
 */
import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const args = process.argv.slice(2)
const root = args.find((a) => a.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const mode = args.includes('--swiftshader') ? 'swiftshader' : args.includes('--native') ? 'native' : 'cpu'
const caseId = args.find((a) => a.startsWith('--case='))?.slice(7)
const dataset = caseId ?? args.find((a) => a.startsWith('--dataset='))?.slice(10) ?? 'thorax'
assert.match(dataset, /^[a-z0-9_-]+$/)
const study = caseId
  ? JSON.parse(await readFile('src/data/pathology.json', 'utf8')).find((c) => c.id === caseId)
  : JSON.parse(await readFile('src/data/datasets/' + dataset + '.json', 'utf8'))
assert.ok(study && !study.image, 'Choose a volume case, not a radiograph')
const second = args.includes('--t2') || args.includes('--second')
assert.ok(!second || study.modality === 'MRI', '--second requires paired MRI sequences')
const series =
  study.modality !== 'MRI'
    ? []
    : Object.keys(
        caseId ? study.sequences : JSON.parse(await readFile('public/' + study.manifest, 'utf8')).sequences,
      )
assert.ok(!second || series.length > 1, 'No second series in this study')
const axis = study.initialAxis ?? 'axial'
const startIndex = study.initialPoint[{ sagittal: 0, coronal: 1, axial: 2 }[axis]]
// A 20-step forward sweep would overshoot the short cervical MRI grid.
// Use --sweep=10 only there. Retain 8 warm-ups, then 80 one-slice events.
const sweep = Number(args.find((a) => a.startsWith('--sweep='))?.slice(8) ?? 20)
assert.ok(sweep === 10 || sweep === 20, '--sweep must be 10 or 20')
const labels = args.includes('--labels')
assert.ok(!labels || (!caseId && !second), 'Measure callouts on a native atlas with a mask')
const modality = series.length ? 'MRI ' + series[Number(second)] : 'CT'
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
  area: caseId ? 'pathology' : 'anatomy',
  modality,
  axis,
  sweep,
  labels,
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
  if (caseId || dataset !== 'thorax') {
    const start = await page.evaluate(() => performance.now())
    if (caseId) {
      await page.locator('#pathology').click()
      const target = '[data-case=' + dataset + ']'
      await page.locator(target).click()
      await page.waitForSelector(ready + target + '[aria-current=true]', { timeout: 90000 })
    } else {
      await page.locator('#dataset').click()
      await page.locator('#dataset-' + dataset).click()
    }
    await page.waitForSelector(ready + '.scan[data-drawn="' + startIndex + '"]', {
      timeout: 90000,
    })
    await waitHandle()
    result.switchToFullMs = await page.evaluate((start) => Math.round(performance.now() - start), start)
  } else result.loadToFullMs = result.homeToFullMs
  // Measure the actual projected step, rather than moving an arbitrary number
  // of pixels. An anisotropic case can otherwise skip slices or hit an end.
  const handle = page.locator('[data-handle=slide]')
  const startGrip = await handle.boundingBox()
  await page.keyboard.press('PageDown')
  await page.waitForSelector(ready + '.scan[data-drawn="' + (startIndex + 10) + '"]')
  const endGrip = await handle.boundingBox()
  const inc = { x: (endGrip.x - startGrip.x) / 10, y: (endGrip.y - startGrip.y) / 10 }
  for (const kind of ['wheel', 'drag']) {
    await page.keyboard.press('r')
    if (second) await page.locator(caseId ? '#case-series-1' : '#series-1').click()
    if (labels) {
      await page.locator('#leaders[aria-pressed=false]').click()
      await page.waitForSelector('.scan:not([data-leaders=""])')
    }
    await page.waitForSelector(
      ready + '.scan[data-modality="' + modality + '"][data-drawn="' + startIndex + '"]',
    )
    const r = await handle.boundingBox()
    const x = Math.round(r.x + r.width / 2),
      y = Math.round(r.y + r.height / 2)
    if (kind === 'drag') {
      await page.mouse.move(x, y)
      await page.mouse.down()
    }
    const samples = await page.evaluate(
      async ({ kind, x, y, inc, sweep }) => {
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
          const step = i % (2 * sweep),
            delta = step < sweep ? 1 : -1,
            offset = step < sweep ? step + 1 : 2 * sweep - 1 - step
          const previous = img.dataset.drawn,
            top = grip.style.top,
            left = grip.style.left
          const event =
            kind === 'wheel'
              ? new WheelEvent('wheel', { deltaY: delta * 90, bubbles: true, cancelable: true })
              : new PointerEvent('pointermove', {
                  bubbles: true,
                  buttons: 1,
                  pointerId: 1,
                  pointerType: 'mouse',
                  isPrimary: true,
                  clientX: x + inc.x * offset,
                  clientY: y + inc.y * offset,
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
                (grip.style.top !== top || grip.style.left !== left) &&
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
          if (Number(img.dataset.drawn) - Number(previous) !== delta)
            throw Error(
              'Expected a single slice step for ' + kind + ': ' + previous + ' -> ' + img.dataset.drawn,
            )
          const boundary = await raf()
          if (i >= 8)
            out.push({ index: Number(img.dataset.drawn), commit: drawn - start, elapsed: boundary - start })
        }
        return out
      },
      { kind, x, y, inc, sweep },
    )
    if (kind === 'drag') await page.mouse.up()
    assert.equal(samples.length, 80)
    result[kind] = {
      synchronizedUpdates: samples.length,
      slicesPerUpdate: 1,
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
    const suffix =
      (dataset === 'thorax'
        ? ''
        : '-' + dataset + (second ? '-' + series[1].toLowerCase().replaceAll(' ', '-') : '')) +
      (labels ? '-labels' : '')
    await writeFile('docs/qa/' + prefix + mode + suffix + '.json', JSON.stringify(result, null, 2) + '\n')
  }
  if (args.includes('--strict'))
    for (const kind of ['drag', 'wheel'])
      assert.ok(result[kind].throughNextRafMs.p95 < 50, kind + ' p95 >=50 ms')
} finally {
  await browser.close()
}
