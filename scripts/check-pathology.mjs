/** Exercise the built viewer by pointer and keyboard. No application store hooks
 * are exposed. The label anchor is projected independently from the public grid. */
import assert from 'node:assert/strict'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const argv = process.argv.slice(2)
const root = argv.find((x) => x.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const live = new URL(root).hostname.endsWith('.github.io')
const webgl = argv.includes('--webgl')
const shot = argv.includes('--shots')
const json = async (name) => JSON.parse(await readFile(name, 'utf8'))
const [cases, credits, lists] = await Promise.all(
  ['pathology', 'attribution', 'pathology-checklists'].map((name) => json('src/data/' + name + '.json')),
)
const browser = await chromium.launch({
  args: webgl ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-gpu'],
})
const desktop = { width: 1440, height: 900 }
const context = await browser.newContext({ viewport: desktop, deviceScaleFactor: 1, reducedMotion: 'reduce' })
const page = await context.newPage()
page.setDefaultTimeout(webgl || live ? 75000 : 18000)
if (webgl) await page.addInitScript(() => localStorage.setItem('anato.v1.renderer', '"gpu"'))
const issues = [],
  checks = [],
  casesSeen = [],
  shots = [],
  urls = new Set()
const sizes = [
  [320, 700],
  [360, 780],
  [390, 844],
  [768, 1024],
  [810, 1080],
  [844, 390],
  [1024, 768],
  [1152, 864],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
]
const pass = (label) => {
  checks.push(label)
  console.log('PASS:', label)
}
const $ = (s) => page.locator(s)
const tap = (s) => $(s).first().click()
const attr = (s, key) =>
  $(s)
    .first()
    .getAttribute('data-' + key)
const box = (s) => $(s).first().boundingBox()
const key = (k) => page.keyboard.press(k)
const frames = async () =>
  page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
const see = (s, timeout) => $(s).first().waitFor({ state: 'visible', timeout })
const ready = '.app[data-quality=full][data-ready=yes] '
const first = '[data-pane=slice] '
const scan = first + '.scan'
const ref = '[data-pane=reference] '
const handle = '[data-handle=slide]'
const progress = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem('anato.v1.pathology.review') ?? '{}'))
const drawn = async (s = scan) => Number(await attr(s, 'drawn'))
const putSlice = async (index) => {
  await $('#slice').evaluate((el, i) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(i + 1))
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }, index)
  await see(scan + '[data-drawn="' + index + '"]')
}
const waitMask = async (expected) => {
  await see(scan + '[data-highlight="' + expected + '"]')
  await frames()
}
const waitStill = async (s = first) => {
  await page.waitForFunction((sel) => {
    const img = document.querySelector(sel)
    return img?.naturalWidth > 0 && img.clientWidth > 10
  }, s + '.still-frame img')
}
const screen = async (label) => {
  if (!shot) return
  const path = 'docs/milestones/b8-' + (live ? 'live-' : '') + label + '.png'
  if (shots.includes(path)) return
  await page.mouse.move(3, 3)
  await page.evaluate(() => document.fonts.ready)
  await frames()
  await page.screenshot({ path, animations: 'disabled' })
  shots.push(path)
}
const clickAt = async (sel, x, y) => {
  const r = await box(sel)
  return page.mouse.click(r.x + r.width * x, r.y + r.height * y)
}
const drag = async (sel, dx, dy, button = 'left') => {
  const r = await box(sel),
    x = r.x + r.width / 2,
    y = r.y + r.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down({ button })
  await page.mouse.move(x + dx, y + dy, { steps: webgl ? 2 : 5 })
  await page.mouse.up({ button })
  await frames()
}
async function open(id) {
  const c = cases.find((x) => x.id === id)
  if (!(await $('.disease-list').count())) await tap('#path-index')
  await tap('[data-case=' + id + ']')
  await see(ready + '[data-case=' + id + '][aria-current=true]', 90000)
  if (!c.image) {
    await see(ready + scan + '[data-drawn="' + c.initialPoint[2] + '"]', 90000)
    await see(handle)
  } else await waitStill()
  await see('.stage3 canvas')
  await frames()
  assert.equal(await $('.cpu-model').count(), webgl ? 0 : 1)
  assert.equal(await $('#path-compare').isEnabled(), true)
  return c
}
async function control(c) {
  await tap('#path-compare')
  await see(ref + (c.image ? 'img' : '.scan'), 90000)
  await frames()
  assert.equal(await $('.stage3').count(), 0)
  const source = credits.find((x) => x.id === c.control)
  assert.ok((await $('[data-pane=reference] + .image-credit').innerText()).includes(source.study))
  if (c.image) {
    await waitStill(ref)
    assert.equal(await $('.still-frame img').count(), 2)
    assert.match(await $('.compare-note').innerText(), /khác người/)
  } else {
    const normal = ref + '.scan'
    assert.equal(await attr(normal, 'highlight'), '0')
    assert.equal(await drawn(normal), c.controlAnchor[2])
    if (c.modality === 'MRI') {
      assert.equal(await attr(normal, 'modality'), 'MRI T1')
      assert.match(await $('.compare-note').innerText(), /khác chuỗi/)
    } else assert.match(await $('.compare-note').innerText(), /người khác/)
    if (c.id === 'pdac') await screen('b')
    const old = await drawn(normal)
    await $(ref + '.image-area').hover()
    for (let i = 0; i < 5; i++) await page.mouse.wheel(0, 95)
    await page.waitForFunction(
      (n) => +document.querySelector('[data-pane=reference] .scan').dataset.drawn > n,
      old,
    )
    assert.ok((await drawn()) > c.initialPoint[2])
    await putSlice(c.initialPoint[2])
    await see(normal + '[data-drawn="' + old + '"]')
    const w = await attr(scan, 'width'),
      rw = await attr(normal, 'width')
    await drag(ref + '.image-area', 22, 14, 'right')
    assert.equal(await attr(scan, 'width'), w)
    assert.notEqual(await attr(normal, 'width'), rw)
  }
  await tap('#path-compare')
  await see('.stage3 canvas')
  if (!c.image) await see(handle)
}
async function checkVolume(c) {
  const i = c.initialPoint[2]
  await waitMask(c.lesion)
  const y = (await box(handle)).y
  const before = await $(scan).evaluate((e) => e.toDataURL().slice(-1200))
  await $(first + '.image-area').hover()
  await page.mouse.wheel(0, 95)
  await see(scan + '[data-drawn="' + (i + 1) + '"]')
  await frames()
  assert.notEqual((await box(handle)).y, y)
  if (!webgl) assert.notEqual(await $(scan).evaluate((e) => e.toDataURL().slice(-1200)), before)
  await drag(handle, 0, -22)
  const moved = await drawn()
  assert.ok(moved > i + 1, c.id + ' plane drag did not advance scan')
  assert.equal(+(await $('#slice').inputValue()), moved + 1)
  if (!webgl) await see('.cpu-model[data-composed="' + moved + '"]')
  await key('r')
  await see(scan + '[data-drawn="' + i + '"]')
  const width = await attr(scan, 'width')
  await drag(first + '.image-area', 15, 17, 'right')
  assert.notEqual(await attr(scan, 'width'), width)
  await key('r')
  await tap('#measure')
  await drag(first + '.image-area', 33, 14)
  await see('[data-marks="1"]')
  await tap('#undo')
  await see('[data-marks="0"]')
  await tap('#select')
  if (c.modality === 'MRI') {
    const other = c.id === 'stroke' ? 'ADC' : 'FLAIR'
    await tap('#case-series-1')
    await see(scan + '[data-modality="MRI ' + other + '"]')
    assert.equal(await drawn(), i)
    assert.equal(await attr(scan, 'units'), other === 'ADC' ? 'µm²/s' : 'a.u.')
    await waitMask(c.lesion)
    await tap('#case-series-0')
  }
  await tap('#path-layer')
  await waitMask(0)
  assert.equal(await $('.marker-label').count(), 0)
  await tap('#path-layer')
  await waitMask(c.lesion)
  await see('.marker-label')
  assert.equal(await $('.marker-label').innerText(), c.name.vi)
  if (c.id === 'glioma') await screen('c')
  if (c.id === 'pleural') {
    await tap(first.trim() + ' + details summary')
    await see('.image-credit[open] .credit-content')
    await screen('a')
    await tap('.image-credit[open] summary')
  }
}
async function checkStill(c) {
  await see('.film-hint')
  assert.match(await $('.compare-note').innerText(), /Vị trí minh họa, không phải đo đạc/)
  assert.equal(await $('#slice, .scan, #wl, #measure, #hu, .handle, .export-slice').count(), 0)
  assert.equal(await $('.still-frame img').count(), 1)
  const orig = await box('.still-frame')
  await $('.still-area').hover()
  await page.mouse.wheel(0, -110)
  await page.waitForFunction(() => +document.querySelector('#still-zoom').value > 1)
  assert.ok((await box('.still-frame')).width > orig.width)
  await key('r')
  assert.equal(+(await $('#still-zoom').inputValue()), 1)
  await tap('#path-layer')
  assert.equal(await $('.film-hint').count(), 0)
  await tap('#path-layer')
  if (c.id === 'neck') await screen('e')
}
async function blind(c) {
  await tap('#read-this')
  await see(ready + '.read-question')
  assert.equal(await $('.diagnosis-choice').count(), 4)
  assert.ok(await $('#read-submit').isDisabled())
  const concealed = async () => {
    assert.equal(
      await $(
        '.stage3,.marker-label,.path-checks,.disease-list,.film-hint,.case-precision,.clinical-block,#case-checklist,#path-layer,#center-lesion,#marks,.export-slice,.read-result',
      ).count(),
      0,
    )
    assert.equal(await $('.image-credit.concealed').count(), 1)
    if (!c.image) await waitMask(0)
  }
  await concealed()
  if (c.modality === 'MRI') {
    await tap('#case-series-1')
    assert.equal(await drawn(), c.readPoint[2])
    await key('l')
    await key('r')
    await key('Control+k')
    await concealed()
    await tap('#path-compare')
    await see(ref + '.scan', 90000)
    await concealed()
    await tap('#path-compare')
    assert.equal(await drawn(), c.readPoint[2])
  }
  if (c.image) await waitStill()
}
async function mark(c) {
  if (c.image) await clickAt('.still-frame', c.zone[0], c.zone[1])
  else {
    await putSlice(c.initialPoint[2])
    const m = await json('public/' + c.manifest)
    const r = await box(scan)
    const margin = Math.min(30, Math.min(r.width, r.height) * 0.065)
    const scale = Math.min(
      (r.width - margin) / (m.dims[0] * m.spacing[0]),
      (r.height - margin) / (m.dims[1] * m.spacing[1]),
    )
    // Radiological axial: R and A are to screen left and top, respectively.
    const offset = (i) => ((m.dims[i] - 1) / 2 - c.initialPoint[i]) * m.spacing[i] * scale
    await page.mouse.click(r.x + r.width / 2 + offset(0), r.y + r.height / 2 + offset(1))
  }
  await see('.read-pin')
}
async function score(c, correct = true) {
  const before = (await progress())[c.id]?.trials ?? 0
  const option = correct ? c.name.vi : c.distractors[0].vi
  await $('.diagnosis-choice').filter({ hasText: option }).first().click()
  assert.ok(await $('#read-submit').isEnabled())
  if (c.id === 'stroke' && correct) await screen('d')
  await tap('#read-submit')
  await see(ready + '.read-result')
  await see('.stage3 canvas')
  const result = await $('.read-point-result').innerText()
  assert.match(result, correct ? /đúng vùng.*Chẩn đoán: đúng/ : /ngoài vùng.*chưa đúng/)
  assert.ok((await $('.read-result').innerText()).includes(c.name.vi))
  assert.ok((await $('.read-result sup button').count()) > 0)
  const saved = (await progress())[c.id]
  assert.equal(saved.trials, before + 1)
  assert.equal(saved.streak > 0, correct)
  assert.ok(saved.due > Date.now())
  if (c.id === 'stroke' && correct) await screen('d-result')
  await tap('#path-learn')
  await see(ready + '[data-case=' + c.id + '][aria-current=true]')
  assert.ok(
    await $('#path-compare').isEnabled(),
    'return from scored reading must not leave a stale busy state',
  )
}
async function responsive() {
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    await frames()
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll('.app,.tools,.top,.transport,footer,.case-tools .layouts,.rail-h')]
        .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
        .map((e) => [e.className, e.clientWidth, e.scrollWidth]),
    )
    assert.deepEqual(overflow, [], 'overflow at ' + width + ': ' + JSON.stringify(overflow))
    const a = await box('.stage3'),
      b = await box('.image-area')
    assert.ok(
      a.height > 75 && b.height > 75 && a.width > 135 && b.width > 135,
      'viewer too small at ' + width,
    )
    assert.ok(a.x + a.width <= b.x + 1 || a.y + a.height <= b.y + 1, 'panes overlap at ' + width)
    if (width === 390 || width === 810) await screen(width === 390 ? 'mobile' : 'tablet')
  }
  await page.setViewportSize(desktop)
  await frames()
}
page.on('pageerror', (e) => issues.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') issues.push(m.text().slice(0, 300))
})
context.on('request', (r) => {
  if (/^https?:/.test(r.url()) && (r.method() !== 'GET' || !r.url().startsWith(root)))
    issues.push([r.method(), r.url()])
})
context.on('response', (r) => {
  if (r.status() >= 400) issues.push([r.status(), r.url()])
  else if (r.url().startsWith(root)) urls.add(r.url().slice(root.length))
})
try {
  await mkdir('.cache', { recursive: true })
  await page.goto(root, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await see(ready + handle, 90000)
  await tap('#pathology')
  await see(ready + '[data-case=pleural]', 90000)
  assert.equal(await $('.disease-group').count(), 4)
  assert.equal(await $('.disease-row').count(), cases.length)
  await key('Control+k')
  await see('#search:focus')
  await $('#search').fill('nhoi mau')
  assert.equal(await $('.disease-row').count(), 1)
  assert.equal(await attr('.disease-row', 'case'), 'stroke')
  await $('#search').fill('')
  await $('.case-filters select').first().selectOption('MRI')
  await $('.case-filters select').last().selectOption('advanced')
  assert.equal(await attr('.disease-row', 'case'), 'glioma')
  await $('#search').fill('zero-matches-qa')
  await tap('.case-empty button')
  await tap('.lang')
  await see('html[lang=en] [data-case=pleural]')
  assert.match(await $('.case-article h1').innerText(), /Pleural effusion/)
  await tap('.lang')
  pass('Organ groups, accents, modality, difficulty, no matches, reset, VI and EN')
  for (const item of cases) {
    const c = await open(item.id)
    assert.ok((await $('.case-article h1').innerText()).includes(c.name.vi))
    assert.equal(await $('.clinical-block').count(), 5)
    assert.equal(await $('.image-credit summary').count(), 2)
    const credit = $('[data-pane=slice] + details')
    assert.ok((await credit.innerText()).includes(c.study))
    assert.ok(
      (await credit.locator('a').evaluateAll((a) => a.map((e) => e.getAttribute('href')))).includes(c.source),
    )
    if (c.image) await checkStill(c)
    else await checkVolume(c)
    await control(c)
    await tap('#case-checklist')
    const list = lists.find((x) => x.id === c.checklist)
    assert.equal(await $('.path-checks li').count(), list.steps.length)
    assert.equal(await $('.path-checks li:has(sup button)').count(), list.steps.length)
    await $('.path-checks input').first().check()
    if (c.id === 'renal') await screen('d-checklist')
    await tap('#case-notes')
    if (c.id === 'stroke' && !webgl) await responsive()
    await blind(c)
    await mark(c)
    assert.equal(await $('#read-submit').isDisabled(), true)
    await score(c)
    casesSeen.push({
      id: c.id,
      modality: c.modality,
      type: c.dataType,
      checklistSteps: list.steps.length,
      study: c.study,
      control: c.control,
      pin: 'hit',
      diagnosis: 'correct',
    })
    pass(
      c.id +
        (c.image
          ? ': real still, 3D illustration, zoom only, lesion hint'
          : ': plane drag, wheel, W/L, measurement, lesion layer') +
        ', control, checklist, self-read and return',
    )
  }
  await tap('#credits')
  assert.equal(await $('.credit-index details').count(), cases.length + credits.length)
  for (const entry of [...cases, ...credits]) {
    const line = $('[data-credit=' + entry.id + ']'),
      content = await line.textContent()
    assert.ok(
      [entry.study, entry.author, entry.license, entry.accessed, entry.changes.vi].every((x) =>
        content.includes(x),
      ),
      entry.id,
    )
    const links = await line.locator('a').evaluateAll((els) => els.map((e) => e.getAttribute('href')))
    assert.ok(links.includes(entry.source) && links.includes(entry.licenseUrl))
  }
  await tap('[data-credit=neck] summary')
  await $('[data-credit=neck]').evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await screen('f')
  await key('Escape')
  pass('All primary and control credits: author, original, ID, edits, license, access date')
  const c = await open('pleural')
  await blind(c)
  await clickAt(scan, 0.5, 0.5)
  await see('.read-pin')
  await score(c, false)
  await see('#path-wrong')
  if (!webgl) {
    await see('[data-offline=atlas],[data-offline=all]', 120000)
    await tap('#settings')
    if (await $('#cache-cases').count()) await tap('#cache-cases')
    await see('.stored', 180000)
    await key('Escape')
    await context.setOffline(true)
  }
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 90000 })
  await see(ready + handle, 90000)
  await tap('#pathology')
  await see(ready + '#path-wrong', 90000)
  await tap('#case-checklist')
  assert.ok(await $('.path-checks input').first().isChecked())
  await tap('#path-wrong')
  await see(ready + '.read-question')
  assert.equal(await drawn(), c.readPoint[2])
  await mark(c)
  await score(c)
  assert.equal(await $('#path-wrong').count(), 0)
  const saved = await progress()
  assert.equal(saved[c.id].hits, 2)
  assert.equal(saved[c.id].trials, 3)
  pass(
    'Miss and 10-minute review record, checklist persisted, reload, errors-only retry, correct answer clears queue',
  )
  if (!webgl) {
    for (const id of ['stroke', 'pdac', 'neck']) {
      const study = await open(id)
      await control(study)
    }
    pass('Offline reload and real MR, CT and radiograph including three independent control images')
    await context.setOffline(false)
  }
  await tap('#path-self')
  await see(ready + '.read-question', 90000)
  await tap('#anatomy')
  await see(ready + '#dataset', 90000)
  await see(handle)
  assert.equal(await $('.case-article').count(), 0)
  assert.equal(await attr('.scan', 'highlight'), '8')
  pass('Blind practice opens from header and returns to the original atlas')
  assert.deepEqual(issues, [])
  const result = {
    root,
    checkedUTC: new Date().toISOString(),
    browser: browser.version(),
    renderer: webgl ? 'WebGL 2 (SwiftShader)' : 'CPU depth + Canvas 2D',
    sizes: webgl ? [desktop] : sizes,
    checks,
    cases: casesSeen,
    progress: saved,
    uniqueStudyUrls: urls.size,
    issues,
    shots,
  }
  if (argv.includes('--save')) {
    const name = (live ? 'live-' : '') + 'pathology' + (webgl ? '-webgl' : '')
    await writeFile('docs/qa/' + name + '.json', JSON.stringify(result, null, 2) + '\n')
  }
  console.log('OK:', checks.length, 'checks;', casesSeen.length, 'cases;', issues.length, 'issues')
} catch (err) {
  console.error('After:', checks.at(-1), issues.slice(0, 3))
  await page.screenshot({ path: '.cache/pathology-error' + (webgl ? '-gl' : '') + '.png' }).catch(() => {})
  throw err
} finally {
  await browser.close()
}
