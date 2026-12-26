import { chromium } from 'playwright'
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises'
import assert from 'node:assert/strict'
const args = process.argv.slice(2)
const root = args.find((a) => a.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const webgl = args.includes('--webgl')
const browser = await chromium.launch({
  args: [
    '--no-sandbox',
    ...(webgl ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-gpu']),
  ],
})
const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 })
const page = await context.newPage()
if (webgl) await page.addInitScript(() => localStorage.setItem('anato.v1.renderer', '"gpu"'))
page.setDefaultTimeout(15000)
await mkdir('.cache', { recursive: true })
const issues = [],
  http = new Set(),
  checks = []
const pass = (label) => {
  console.log('PASS:', label)
  checks.push(label)
}
const loc = (s) => page.locator(s)
const see = (selector, timeout = 15000) => loc(selector).first().waitFor({ state: 'visible', timeout })
const click = (s) => loc(s).first().click()
const key = (k) => page.keyboard.press(k)
const ready = '.app[data-quality=full][data-ready=yes]'
const waitAtlas = async () => {
  await see(ready + ' [data-handle=slide]', 90000)
  await see(ready + ' [data-drawn="114"]', 90000)
  await page.evaluate(() => document.fonts.ready)
}
const frames = () =>
  page.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))),
  )
const attr = (s, k) => loc(s).first().getAttribute(k)
const rect = (s) => loc(s).first().boundingBox()
const pressAt = async (sel, x, y) => {
  const r = await rect(sel)
  await page.mouse.click(r.x + x * r.width, r.y + y * r.height)
}
const drag = async (sel, x, y, dx, dy, button = 'left') => {
  const r = await rect(sel),
    ox = r.x + x * r.width,
    oy = r.y + y * r.height
  await page.mouse.move(ox, oy)
  await page.mouse.down({ button })
  await page.mouse.move(ox + dx, oy + dy, { steps: webgl ? 2 : 6 })
  await page.mouse.up({ button })
  await frames()
}
const slide = '[data-handle=slide]'
const ct = '.image-area'
const closeDialog = async () => {
  await key('Escape')
  await loc('dialog').waitFor({ state: 'hidden' })
}
const nextSlice = async () => {
  const before = +(await attr('.scan', 'data-drawn'))
  await loc(ct).first().hover()
  await page.mouse.wheel(0, 100)
  await see('[data-drawn="' + (before + 1) + '"]')
  await frames()
}
page.on('pageerror', (e) => issues.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') issues.push(m.text().slice(0, 300))
})
context.on('request', (r) => {
  if (/^https?:/.test(r.url()) && (!r.url().startsWith(root) || r.method() !== 'GET'))
    issues.push('Unexpected request ' + r.method() + ' ' + r.url())
})
context.on('response', (r) => {
  if (r.status() >= 400) issues.push([r.status(), r.url()])
  else if (r.url().startsWith(root)) http.add(r.url().slice(root.length))
})
try {
  await page.goto(root, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await waitAtlas()
  await frames()
  assert.equal(await loc('.cpu-model').count(), webgl ? 0 : 1)
  assert.equal(await attr('.scan', 'data-highlight'), '8')
  assert.equal(await loc('.marker-label').textContent(), 'Động mạch chủ')
  const old = (await rect(slide)).y
  const img = await loc('.scan').evaluate((e) => e.toDataURL().slice(-800))
  await nextSlice()
  assert.notEqual(old, (await rect(slide)).y)
  assert.notEqual(img, await loc('.scan').evaluate((e) => e.toDataURL().slice(-800)))
  await drag(slide, 0.5, 0.5, 0, -27)
  assert.ok(+(await attr('.scan', 'data-drawn')) > 119)
  await drag('[data-handle="0"]', 0.5, 0.5, 0, -24)
  assert.match(await loc('.angles').textContent(), /U 11°/)
  await key('r')
  await key('2')
  assert.equal(await attr('#slice', 'max'), '191')
  await key('3')
  assert.equal(await attr('#slice', 'max'), '237')
  await key('1')
  await key('ArrowUp')
  assert.equal(await attr('.scan', 'data-drawn'), '115')
  await key('r')
  pass('CT changes on wheel, handle on scroll, true oblique and keyboard axis changes')
  await pressAt(ct, 0.68, 0.4)
  await see('.scan[data-highlight="4"]')
  assert.equal(await loc('.marker-label').textContent(), 'Thùy trên phổi trái')
  await pressAt('.stage3', 0.31, 0.38)
  await see('.scan[data-highlight="1"]')
  assert.equal(await loc('.article h1').textContent(), 'Thùy trên phổi phải')
  assert.equal(await loc('.marker-label').textContent(), 'Thùy trên phổi phải')
  await key('l')
  assert.equal(await loc('.marker-label').count(), 0)
  assert.equal(await loc('.article h1').count(), 0)
  await key('l')
  await key('r')
  await click('.viewer3 .pop>button')
  await page.getByRole('button', { name: 'Cắt hẳn', exact: true }).click()
  assert.match(await loc('.viewer3 .pop>button').innerText(), /Cắt hẳn/)
  pass('CT to 3D and 3D to CT selection, labels, clipping mode')
  await click('#mpr')
  await see('[data-pane=coronal] .scan')
  assert.equal(await loc('.scan').count(), 3)
  await key('r')
  await key('ArrowUp')
  assert.equal(await attr('[data-pane=axial] .scan', 'data-drawn'), '115')
  await click('#pair')
  await key('Control+k')
  await loc('#search').fill('Vena cava superior')
  await key('Enter')
  assert.equal(await attr('.scan', 'data-highlight'), '10')
  await key('r')
  await click('.searchbox .btn')
  await key('d')
  await see('#debug')
  await key('d')
  await click('.lang')
  assert.equal(await loc('html').getAttribute('lang'), 'en')
  await click('.lang')
  pass('MPR, Latin search, debug overlay, VI/EN')
  await click('#compare')
  await see('[data-pane=match] .scan')
  assert.deepEqual(await loc('.scan').evaluateAll((list) => list.map((c) => c.dataset.width)), [
    '1500',
    '400',
  ])
  await nextSlice()
  assert.deepEqual(await loc('.scan').evaluateAll((list) => list.map((c) => c.dataset.drawn)), ['115', '115'])
  await click('#window-b')
  await click('[data-pane=match] .preset:nth-child(4) .btn')
  assert.deepEqual(await loc('.scan').evaluateAll((list) => list.map((c) => c.dataset.width)), [
    '1500',
    '2800',
  ])
  await drag('[data-pane=match] .image-area', 0.4, 0.4, 16, 18, 'right')
  assert.notEqual(await attr('[data-pane=match] .scan', 'data-width'), '2800')
  assert.equal(await attr('[data-pane=slice] .scan', 'data-width'), '1500')
  pass('Synced dual windows with independent drag and preset W/L')
  await click('#pair')
  await key('r')
  await click('#measure')
  await drag(ct, 0.18, 0.605, 68, 8)
  await click('#arrow')
  await drag(ct, 0.245, 0.36, 53, 42)
  await click('#note')
  await pressAt(ct, 0.18, 0.335)
  await loc('#note-text').fill('Mốc ôn tập')
  await key('Enter')
  await see('[data-marks="3"]')
  await click('#hu')
  await pressAt(ct, 0.35, 0.41)
  await see('[data-marks="4"]')
  await key('Control+z')
  await see('[data-marks="3"]')
  const download = page.waitForEvent('download')
  await click('.export-slice')
  await (await download).saveAs('.cache/export.png')
  assert.ok((await stat('.cache/export.png')).size > 20000)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await waitAtlas()
  await see('[data-marks="3"]')
  await nextSlice()
  await see('[data-marks="0"]')
  await click('#marks')
  await click('.mark-row>button')
  await see('[data-marks="3"]')
  pass('Measurements, HU, notes, arrows, undo, PNG, persistent marks and relocation')
  await click('#quiz')
  await click('.answer')
  await see('#quiz-next')
  await click('#quiz-next')
  assert.match(await loc('.quiz .row-between').innerText(), /2 \/ 10/)
  assert.ok(
    await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('anato.v1.review'))).length === 1),
  )
  await click('#check')
  await see('.checklist')
  assert.equal(await loc('.checklist .step').count(), 6)
  await click('.step input')
  await click('.step:nth-of-type(6) header button')
  assert.equal(await attr('#slice', 'max'), '237')
  await click('#explore')
  await click('#library')
  assert.equal(await loc('dialog .citation').count(), 15)
  await loc('dialog .searchbox input').fill('41195303')
  assert.equal(await loc('dialog .citation').count(), 1)
  await closeDialog()
  await click('#credits')
  await see('.credits')
  await closeDialog()
  pass('Quiz, saved progress, checklist, 15 references, PubMed search, credits')
  if (!webgl) {
    await see('[data-offline=atlas], [data-offline=all]', 90000)
    await click('#settings')
    if (await loc('#cache-cases').count()) await click('#cache-cases')
    await see('.stored', 150000)
    await closeDialog()
    await context.setOffline(true)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await waitAtlas()
    await click('#cases')
    await see('.triplet [data-handle=slide]')
    for (const [index, name] of [
      [1, 'Tràn dịch màng phổi'],
      [2, 'Tràn dịch màng ngoài tim'],
    ]) {
      if (index === 2) await page.getByRole('button', { name: 'Ca 2', exact: true }).click()
      await see('#check-case')
      await click('#reveal-case')
      await see('.case .response h3')
      assert.equal((await loc('.case .response h3').textContent()).trim(), name)
      await see('.triplet [data-handle=slide]')
      assert.equal(await attr('[data-pane=slice] .scan', 'data-highlight'), '2')
      assert.equal(await attr('[data-pane=reference] .scan', 'data-highlight'), '0')
    }
    await click('#explore')
    await waitAtlas()
    pass('Offline reload and both lesion CTs with independent reference volume')
    const manifest = JSON.parse(await readFile('public/volumes/thorax/manifest.json', 'utf8'))
    const file = await readFile('public/' + manifest.preview.url)
    const storage = await page.evaluate(() => JSON.stringify(localStorage))
    await page.evaluate((data) => {
      const dt = new DataTransfer()
      dt.items.add(new File([Uint8Array.from(atob(data), (x) => x.charCodeAt(0))], 'local-demo.nii.gz'))
      window.dispatchEvent(new DragEvent('drop', { cancelable: true, dataTransfer: dt }))
    }, file.toString('base64'))
    await see('#confirm-local')
    assert.equal(await attr('#slice', 'max'), '211')
    await click('#confirm-local')
    await see('.local-name')
    assert.equal(await attr('#slice', 'max'), '106')
    assert.equal(await loc('.viewer3').count(), 0)
    await click('#note')
    await pressAt(ct, 0.45, 0.45)
    await loc('#note-text').fill('Only in RAM')
    await key('Enter')
    await see('[data-marks="1"]')
    assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), storage)
    assert.equal(
      await page.evaluate(async () =>
        (await Promise.all((await caches.keys()).map(async (k) => (await caches.open(k)).keys())))
          .flat()
          .some((r) => r.url.includes('local-demo')),
      ),
      false,
    )
    await click('.layouts>button')
    await waitAtlas()
    await see('[data-marks="3"]')
    pass('Offline drag/drop, explicit consent, no atlas on private film, no persisted local notes')
    await context.setOffline(false)
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [360, 780],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height })
      await frames()
      assert.equal(
        await page.evaluate(() =>
          ['.app', '.tools', '.top', '.transport', 'footer'].every((s) => {
            const e = document.querySelector(s)
            return e.clientWidth + 1 >= e.scrollWidth
          }),
        ),
        true,
        'Unintended overflow at ' + width,
      )
      assert.ok((await rect('.image-area')).height > 100)
      const x = await rect('.stage3'),
        y = await rect('.image-area')
      assert.ok(x.x + x.width <= y.x + 1 || x.y + x.height <= y.y + 1, 'Viewer panes overlap')
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await click('#open-left')
    await see('#search')
    await click('[data-item="1"] .tree-label')
    await click('#open-right')
    assert.equal(await loc('.article h1').textContent(), 'Thùy trên phổi phải')
    await click('.info .rail-h .btn')
    await click('#guide')
    await see('.steps')
    await closeDialog()
    pass('Phone, tablet and desktop bounds, panels and guide')
  }
  const report = {
    root,
    browser: browser.version(),
    renderer: webgl ? 'WebGL 2 (SwiftShader)' : 'CPU',
    checkedUTC: new Date().toISOString(),
    checks,
    issues,
    requests: [...http].sort(),
  }
  assert.deepEqual(issues, [])
  if (args.includes('--save')) {
    const live = new URL(root).hostname.endsWith('.github.io')
    const name = live ? (webgl ? 'live-webgl' : 'live') : webgl ? 'webgl' : 'smoke'
    await writeFile('docs/qa/' + name + '.json', JSON.stringify(report, null, 2) + '\n')
  }
  console.log(
    'OK:',
    http.size,
    'unique HTTP URLs, no status >=400, page errors, third-party requests or uploads',
  )
} catch (err) {
  console.error(issues)
  console.error(
    await page
      .locator('.app')
      .getAttribute('data-offline')
      .catch(() => ''),
  )
  await page.screenshot({ path: '.cache/failed-smoke.png' }).catch(() => {})
  throw err
} finally {
  await browser.close()
}
