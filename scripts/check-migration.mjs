/**
 * Run unchanged against two independent, immutable production builds.
 * No debug globals from the app. Collect canvas pixels, not a DOM mock.
 * node scripts/check-migration.mjs http://127.0.0.1:4230/anatoslice/ before [--cpu] [--measure] [--next]
 */
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { cpus, totalmem } from 'node:os'
import { chromium } from 'playwright'
import { inspectControls, inspectDrag, inspectStepDrag } from './migration-tools.mjs'

const [root, tag, ...args] = process.argv.slice(2)
assert.match(tag, /^[\w-]+$/)
assert.ok(root.endsWith('/'))
const cpu = args.includes('--cpu'),
  next = args.includes('--next') && !cpu
const dir = '.cache/cs3d/' + tag + '/' + (cpu ? 'cpu' : 'webgl')
const measure = args.includes('--measure')
const drag = args.includes('--drag')
const stepDrag = args.includes('--step-drag')
assert.ok([drag, measure, stepDrag].filter(Boolean).length < 2, 'Use independent profiles')
const runs = Number(args.find((s) => s.startsWith('--runs='))?.split('=')[1] ?? (measure || stepDrag ? 3 : 1))
const viewport = measure || drag || stepDrag ? { width: 1366, height: 768 } : { width: 1440, height: 900 }
const reportName = measure ? 'metrics' : drag ? 'drag' : stepDrag ? 'step-drag' : 'visual'
const samples = Number(args.find((s) => s.startsWith('--steps='))?.split('=')[1] ?? (cpu ? 60 : 16))
const out = {
  root,
  cpu,
  viewport,
  tag,
  measuredUTC: new Date().toISOString(),
  machine: { vcpu: cpus().length, model: cpus()[0].model, memoryBytes: totalmem() },
  runs: [],
}
const round = (n) => Math.round(n * 100) / 100
await mkdir(dir, { recursive: true })
for (let run = 1; run <= runs; run++) {
  const browser = await chromium.launch({
    args: [
      '--no-sandbox',
      ...(cpu ? ['--disable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
    ],
  })
  out.chromium = browser.version()
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, serviceWorkers: 'block' })
  page.setDefaultTimeout(90000)
  const errors = [],
    captures = []
  const record = { run, errors }
  const loc = (s) => page.locator(s).first()
  const see = (s) => loc(s).waitFor({ state: 'visible' })
  const click = (s) => loc(s).click()
  const key = (k) => page.keyboard.press(k)
  const raf = () =>
    page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && (!r.url().startsWith(root) || r.method() !== 'GET'))
      errors.push(r.method() + ' ' + r.url())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.on('console', (m) => {
    if (m.type() === 'error' || (/Cornerstone|vtk\.js|WebGL:/.test(m.text()) && m.type() === 'warning')) {
      const msg = m.text().slice(0, 400)
      if (!errors.includes(msg)) errors.push(msg)
    }
  })
  // Count only contexts which issue draw calls. A platform capability probe
  // is not a renderer. WeakMap does not retain discarded canvases.
  await page.addInitScript(
    ({ cpu, next }) => {
      localStorage.setItem('anato.v1.renderer', JSON.stringify(cpu ? 'cpu' : 'gpu'))
      const ids = new WeakMap()
      let n = 0
      const info = (window.__measurement = { contexts: {}, timings: {}, draws: 0, geometry: 0 })
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
        const gl = WebGL2RenderingContext.prototype,
          fn = gl[k]
        gl[k] = function (...a) {
          if (!ids.has(this)) ids.set(this, ++n)
          info.contexts[ids.get(this)] = [this.drawingBufferWidth, this.drawingBufferHeight]
          info.draws++
          if (k.startsWith('drawElements')) info.geometry++
          return fn.apply(this, a)
        }
      }
      function status() {
        const app = document.querySelector('.app'),
          scan = document.querySelector('.scan')
        const grip = !!document.querySelector('[data-handle=slide]')
        const ready = app?.dataset.quality === 'full' && app.dataset.ready === 'yes'
        const t = info.timings
        if (scan?.dataset.drawn === '114') {
          t.firstScanMs ??= performance.now()
          if (
            ready &&
            grip &&
            (!next ||
              (scan.dataset.quality === 'full' &&
                document.querySelector('.stage3 canvas[data-composed="114"]')))
          ) {
            t.fullAndHandleMs = performance.now()
            requestAnimationFrame(() => (t.nextFrameMs = performance.now()))
            return
          }
        }
        requestAnimationFrame(status)
      }
      requestAnimationFrame(status)
    },
    { cpu, next },
  )
  const diagnostics = async () =>
    page.evaluate(() => ({
      app: { ...document.querySelector('.app')?.dataset },
      images: [...document.querySelectorAll('.scan,.stage3 canvas')].map((c) => ({ ...c.dataset })),
      handles: document.querySelectorAll('[data-handle=slide]').length,
      perf: window.__measurement,
    }))
  const sync = async () => {
    await page.waitForFunction((next) => {
      const films = [...document.querySelectorAll('.scan')]
      const model = document.querySelector('.stage3 canvas')
      return (
        films.length &&
        films.every((c) => c.dataset.drawn === c.dataset.index && (!next || c.dataset.quality === 'full')) &&
        (!next ||
          !model ||
          model.dataset.composed === String(Number(document.querySelector('#slice')?.value) - 1))
      )
    }, next)
    await raf()
  }
  const memory = async () => {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('HeapProfiler.collectGarbage')
    const heap = await cdp.send('Runtime.getHeapUsage')
    await cdp.detach()
    const session = await browser.newBrowserCDPSession()
    const { processInfo } = await session.send('SystemInfo.getProcessInfo')
    await session.detach()
    const pss = []
    for (const { id, type } of processInfo) {
      const text = await readFile('/proc/' + id + '/smaps_rollup', 'utf8').catch(() => '')
      const value = text.match(/^Pss:\s+(\d+)/m)
      if (value) pss.push([type, Number(value[1])])
    }
    return {
      heap,
      pssKiB: pss.length === processInfo.length ? pss.reduce((n, [, k]) => n + k, 0) : null,
      processes: pss,
    }
  }
  async function cycle(selector) {
    const stats = await page.evaluate(
      async ({ selector, samples, next, cpu }) => {
        const film = document.querySelector(selector)
        const handle = document.querySelector('[data-handle=slide]')
        const model = document.querySelector('.stage3 canvas')
        const tick = () => new Promise((r) => requestAnimationFrame(() => r(performance.now())))
        const m = window.__measurement
        m.contexts = {}
        await tick()
        const list = []
        for (let i = 0; i < samples + 4; i++) {
          const last = Number(film.dataset.drawn)
          const prev = handle.style.top + '/' + handle.style.left
          const delta = i % 8 < 4 ? 1 : -1
          const wanted = String(last + delta)
          const geo = m.geometry
          const start = performance.now()
          film.parentElement.dispatchEvent(
            new WheelEvent('wheel', { deltaY: delta * 90, bubbles: true, cancelable: true }),
          )
          let now = await tick()
          while (
            film.dataset.drawn !== wanted ||
            prev === handle.style.top + '/' + handle.style.left ||
            (!cpu && !next && m.geometry === geo) ||
            ((cpu || next) && model.dataset.composed !== wanted)
          ) {
            if (now - start > 15000)
              throw Error('No synchronized step: ' + JSON.stringify([wanted, film.dataset, model.dataset, m]))
            now = await tick()
          }
          if (i >= 4) list.push(now - start)
        }
        return { timesMs: list, contextsDrawing: m.contexts }
      },
      { selector, samples, next, cpu },
    )
    const sorted = stats.timesMs.slice().sort((a, b) => a - b)
    if (next) assert.equal(Object.keys(stats.contextsDrawing).length, 1)
    return {
      ...stats,
      frames: samples,
      fps: round((samples * 1000) / sorted.reduce((n, t) => n + t, 0)),
      p50ms: round(sorted[Math.ceil(samples * 0.5) - 1]),
      p95ms: round(sorted[Math.ceil(samples * 0.95) - 1]),
    }
  }
  const shot = async (name) => {
    await sync()
    const data = await page.evaluate(() => {
      const states = []
      for (const c of document.querySelectorAll('.scan')) {
        const k = c.closest('[data-pane]').dataset.pane
        const { index, drawn, highlight, hover, layer, leaders, width, level, inverted, modality } = c.dataset
        states.push({
          k,
          index,
          drawn,
          highlight,
          hover,
          layer,
          leaders,
          width,
          level,
          inverted,
          modality,
          images: { scan: c.toDataURL(), overlay: c.parentElement.querySelector('.overlay').toDataURL() },
        })
      }
      return {
        states,
        list: document.querySelector('.treescroll')?.dataset.inSlice,
        marker: document.querySelector('.marker-label')?.textContent,
        tooltip: document.querySelector('.slice-tip')?.textContent,
        angles: document.querySelector('.angles')?.textContent,
      }
    })
    for (const s of data.states) {
      for (const [layer, url] of Object.entries(s.images))
        await writeFile(
          dir + '/' + name + '-' + s.k + '-' + layer + '.png',
          Buffer.from(url.split(',')[1], 'base64'),
        )
      delete s.images
    }
    await page.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled' })
    captures.push({ name, ...data })
    console.log('  captured', name)
  }
  try {
    await page.goto(root, { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => window.__measurement?.timings.nextFrameMs)
    await page.evaluate(() => document.fonts.ready)
    await sync()
    const { perf } = await diagnostics()
    record.timings = perf.timings
    record.initialContexts = perf.contexts
    assert.equal(await page.locator('.cpu-model').count(), +cpu)
    if (next) await see('.scan[data-engine=cornerstone]')
    if (measure) {
      record.pairMemory = await memory()
      record.pair = await cycle('.scan')
      console.log('  pair', record.pair.fps)
      await key('r')
      await click('#mpr')
      await see('[data-pane=axial] .scan[data-drawn="114"]')
      await sync()
      assert.equal(await page.locator('.scan').count(), 3)
      record.mprMemory = await memory()
      record.mpr = await cycle('[data-pane=axial] .scan')
      console.log('  mpr', record.mpr.fps)
    } else if (stepDrag) {
      record.stepDrag = await inspectStepDrag({ page, loc, key, sync, cpu, next })
      const times = record.stepDrag.samples.map((s) => s.ms).sort((a, b) => a - b)
      console.log('  continuous one-slice drag p50/p95 (ms)', round(times[9]), round(times[18]))
    } else if (drag) {
      record.drag = await inspectDrag({ page, loc, cpu, next })
      console.log('  pointermove p50/p95 (ms)', record.drag.p50ms, record.drag.p95ms)
    } else if (args.includes('--tools')) {
      record.tools = await inspectControls({ page, click, loc, shot, sync, dir })
      record.captures = captures
      record.end = await diagnostics()
    } else {
      await page.mouse.move(3, 3)
      await shot('01-axial')
      const b = await loc('.image-area').boundingBox()
      await page.mouse.move(b.x + b.width * 0.51, b.y + b.height * 0.45)
      await see('.scan[data-hover="8"]')
      await shot('02-hover')
      await page.mouse.down()
      await page.mouse.up()
      await see('#unlock')
      await page.mouse.move(3, 3)
      await shot('03-locked')
      await key('r')
      await click('#leaders')
      await see('.scan:not([data-leaders=""])')
      await shot('04-labels')
      const download = page.waitForEvent('download')
      await click('.export-slice')
      await (await download).saveAs(dir + '/04-export.png')
      await key('PageUp')
      await shot('05-step')
      await key('PageDown')
      await click('#layers-menu')
      await click('#layer-fill')
      await key('Escape')
      await shot('06-fill')
      await click('#standard')
      await click('[data-plane=four-chamber]')
      await see('[data-section=four-chamber]')
      await shot('07-oblique')
      await key('r')
      await click('#mpr')
      await see('[data-pane=axial] .scan[data-drawn="114"]')
      await shot('08-mpr')
      await loc('[data-pane=coronal] .image-area').click()
      await page.mouse.move(3, 3)
      await shot('09-coronal-pick')
      await click('#pair')
      await key('r')
      await loc('.stage3').click({
        position: await loc('.stage3')
          .boundingBox()
          .then((b) => ({ x: b.width * 0.31, y: b.height * 0.32 })),
      })
      await page.mouse.move(3, 3)
      await see('.scan[data-highlight="1"]')
      await shot('10-pick-3d')
      await key('r')
      for (const id of ['abdomen', 'cervical', 'neck-mr', 'brain', 'thorax']) {
        const config = JSON.parse(await readFile('src/data/datasets/' + id + '.json', 'utf8'))
        await click('#dataset')
        await click('#dataset-' + id)
        await see(
          '.app[data-ready=yes][data-quality=full] .scan[data-highlight="' + config.initialLabel + '"]',
        )
        await see('[data-handle=slide]')
        await click('#leaders')
        await see('.scan:not([data-leaders=""])')
        await shot('11-' + id)
      }
      record.captures = captures
      record.end = await diagnostics()
      record.afterSwitch = await memory()
    }
    assert.deepEqual(errors, [])
    out.runs.push(record)
    console.log(tag, run, record.timings)
    await writeFile(dir + '/' + reportName + '.json', JSON.stringify(out, null, 2) + '\n')
  } catch (e) {
    console.error(errors, await diagnostics().catch(() => null))
    await page.screenshot({ path: dir + '/failure.png', timeout: 10000 }).catch(() => {})
    throw e
  } finally {
    await browser.close()
  }
}
