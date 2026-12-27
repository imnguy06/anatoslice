// Optional second pass on the frozen builds. Exercise the actual controls
// (including dragging the image), not direct mutations of the study store.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

// Independent of the isolated trusted events below. Keep the pointer held
// and send one new slice from inside each completed frame. There is no
// Playwright round trip between movements to hide a backed-up compositor.
export async function inspectStepDrag({ page, loc, key, sync, cpu, next }) {
  const grip = loc('[data-handle=slide]')
  const first = await grip.boundingBox()
  await key('PageDown')
  await loc('.scan[data-drawn="124"]').waitFor()
  await sync()
  const last = await grip.boundingBox()
  await key('r')
  await loc('.scan[data-drawn="114"]').waitFor()
  await sync()
  const origin = await grip.boundingBox()
  const x = Math.round(origin.x + origin.width / 2)
  const y = Math.round(origin.y + origin.height / 2)
  const dx = (last.x - first.x) / 10
  const dy = (last.y - first.y) / 10
  await page.mouse.move(x, y)
  await page.mouse.down()
  try {
    const points = await page.evaluate(
      async ({ cpu, next, x, y, dx, dy }) => {
        const handle = document.querySelector('[data-handle=slide]')
        const film = document.querySelector('.scan')
        const model = document.querySelector('.stage3 canvas')
        const slider = document.querySelector('#slice')
        const m = window.__measurement
        const position = () => handle.style.top + '/' + handle.style.left
        const tick = () => new Promise((done) => requestAnimationFrame(() => done(performance.now())))
        const results = []
        let offset = 0
        await tick()
        for (let i = 0; i < 24; ++i) {
          const old = position()
          const geo = m.geometry
          const previous = Number(film.dataset.drawn)
          const delta = i % 8 < 4 ? 1 : -1
          offset += delta
          const wanted = String(previous + delta)
          const event = new PointerEvent('pointermove', {
            bubbles: true,
            buttons: 1,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
            clientX: x + dx * offset,
            clientY: y + dy * offset,
          })
          const start = performance.now()
          handle.dispatchEvent(event)
          for (;;) {
            const ms = (await tick()) - start
            const modelReady = cpu || next ? model.dataset.composed === wanted : m.geometry > geo
            if (
              film.dataset.drawn === wanted &&
              film.dataset.index === wanted &&
              Number(slider.value) - 1 === Number(wanted) &&
              old !== position() &&
              modelReady
            ) {
              results.push({ index: Number(wanted), ms })
              break
            }
            if (ms > 15000)
              throw Error('Unsynchronized single-slice drag: ' + previous + ' -> ' + film.dataset.drawn)
          }
        }
        return results
      },
      { cpu, next, x, y, dx, dy },
    )
    assert.equal(points.length, 24)
    assert.equal(points.at(-1).index, 114)
    return { dx, dy, warmup: points.slice(0, 4), samples: points.slice(4) }
  } finally {
    await page.mouse.up()
  }
}

// Latency, not throughput: deliberately send the next trusted pointer event
// only when the previous position has been reflected on both surfaces.
export async function inspectDrag({ page, loc, cpu, next }) {
  const grip = await loc('[data-handle=slide]').boundingBox()
  const x = Math.round(grip.x + grip.width / 2)
  const y = Math.round(grip.y + grip.height / 2)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.evaluate(
    ({ cpu, next }) => {
      const handle = document.querySelector('[data-handle=slide]')
      const film = document.querySelector('.scan')
      const model = document.querySelector('.stage3 canvas')
      const m = window.__measurement
      const points = (m.pointer = [])
      const position = () => handle.style.top + '/' + handle.style.left
      window.addEventListener(
        'pointermove',
        (e) => {
          if (!e.isTrusted || e.buttons !== 1) return
          const start = performance.now()
          const last = film.dataset.drawn,
            prev = position(),
            geo = m.geometry
          const check = () => {
            const drawn = film.dataset.drawn
            const ready = cpu || next ? model.dataset.composed === drawn : m.geometry > geo
            if (drawn === last || film.dataset.index !== drawn || prev === position() || !ready)
              return requestAnimationFrame(check)
            points.push({ y: e.clientY, index: Number(drawn), ms: performance.now() - start })
          }
          requestAnimationFrame(check)
        },
        { capture: true },
      )
    },
    { cpu, next },
  )
  const times = [3, 6, 9, 12, 9, 6, 3, 0]
  for (let i = 0; i < 24; i++) {
    await page.mouse.move(x, y - times[i % times.length])
    await page.waitForFunction((index) => window.__measurement.pointer.length > index, i, { timeout: 20000 })
  }
  await page.mouse.up()
  const points = await page.evaluate(() => window.__measurement.pointer)
  assert.equal(points.length, 24)
  assert.equal(points.at(-1).index, 114)
  const samples = points.slice(4)
  const sorted = samples.map((row) => row.ms).sort((a, b) => a - b)
  return {
    warmup: points.slice(0, 4),
    samples,
    p50ms: sorted[9],
    p95ms: sorted[18],
    maxMs: sorted[19],
    under50ms: sorted.filter((ms) => ms < 50).length,
  }
}

export async function inspectControls({ page, click, loc, shot, sync, dir }) {
  const area = loc('.image-area')
  const scan = loc('.scan')
  const details = { images: [], model: [] }
  const button = (label) => click('button[title="' + label + '"]')
  const digest = (buf) => createHash('sha256').update(buf).digest('hex')
  const settle = async () => {
    await page.mouse.move(3, 3)
    await sync()
    await sync()
  }
  const record = async (id) => {
    await settle()
    await shot(id)
    const frame = await scan.evaluate((c) => c.toDataURL())
    const pixels = digest(Buffer.from(frame.split(',')[1], 'base64'))
    const { width, height } = await scan.boundingBox()
    details.images.push({ id, pixels, width, height })
    assert.equal(await scan.getAttribute('data-drawn'), '114')
    return pixels
  }
  const drag = async (selector, dx, dy, button = 'left') => {
    await click(selector)
    const rect = await area.boundingBox()
    const x = Math.round(rect.x + rect.width / 2),
      y = Math.round(rect.y + rect.height / 2)
    await page.mouse.move(x, y)
    await page.mouse.down({ button })
    await page.mouse.move(x + dx, y + dy, { steps: 2 })
    await page.mouse.up({ button })
  }
  const initial = await record('t00-normal')
  await button('Đảo sắc độ')
  const inverted = await record('t01-invert')
  assert.notEqual(initial, inverted)
  assert.equal(await scan.getAttribute('data-inverted'), 'true')
  await click('#wl')
  await click('.preset button[title="Phổi"]')
  const lung = await record('t02-preset')
  assert.notEqual(inverted, lung)
  assert.equal(await scan.getAttribute('data-width'), '1500')
  assert.equal(await scan.getAttribute('data-level'), '-600')
  await drag('#select', 24, -18, 'right')
  const wl = await record('t03-window')
  assert.notEqual(lung, wl)
  assert.notEqual(await scan.getAttribute('data-width'), '1500')
  assert.notEqual(await scan.getAttribute('data-level'), '-600')
  await button('Lật ngang')
  const mirror = await record('t04-flip')
  assert.notEqual(wl, mirror)
  await button('Xoay 90°')
  const turn = await record('t05-rotate')
  assert.notEqual(mirror, turn)
  await drag('#zoom', 0, -42)
  const larger = await record('t06-zoom')
  assert.notEqual(turn, larger)
  await drag('#pan', 36, 19)
  assert.notEqual(larger, await record('t07-pan'))
  await button('Vừa khung')
  assert.equal(wl, await record('t08-fit'))
  await click('#select')
  await click('#leaders')
  await loc('.scan:not([data-leaders=""])').waitFor()
  await record('t09-leaders')
  const download = page.waitForEvent('download')
  await click('.export-slice')
  await (await download).saveAs(dir + '/04-export.png')
  const header = loc('[data-pane=slice] .pane-drag')
  const old = await area.boundingBox()
  await header.dblclick()
  await loc('.panes.max').waitFor()
  await record('t10-max')
  assert.ok((await area.boundingBox()).width > old.width * 1.5)
  await header.dblclick()
  const divider = loc('.panes > .divider.col')
  await divider.press('ArrowRight')
  await record('t11-resize')
  assert.ok((await area.boundingBox()).width < old.width)
  await header.dragTo(loc('[data-pane="3d"] .pane-drag'))
  await loc('.panes>.slot:first-child [data-pane=slice]').waitFor()
  await record('t12-swap')
  assert.ok((await area.boundingBox()).x < old.x)
  const model = async (id) => {
    await settle()
    const image = await loc('.stage3').screenshot({ path: dir + '/' + id + '.png', animations: 'disabled' })
    const pixels = digest(image)
    assert.ok(image.length > 15000)
    assert.ok(
      details.model.every((s) => s.pixels !== pixels),
      '3D model did not change: ' + id,
    )
    details.model.push({ id, pixels })
  }
  await model('t13-ghost')
  for (const [label, id] of [
    ['Cắt hẳn', 't14-cut'],
    ['Đảo phía cắt', 't15-reverse'],
    ['Nguyên khối', 't16-solid'],
  ]) {
    await click('.viewer3 .pop>button')
    await button(label)
    await model(id)
  }
  await button('Ẩn hoặc hiện mặt cắt')
  assert.equal(await page.locator('[data-handle=slide]').count(), 0)
  await model('t17-hidden')
  await button('Ẩn hoặc hiện mặt cắt')
  await loc('[data-handle=slide]').waitFor()
  return details
}
