/** Head, face and neck acceptance against the static production site.
 * node scripts/check-head-neck.mjs http://127.0.0.1:4173/anatoslice/ [--webgl]
 * Project independent public voxel anchors, never inject app state or masks. */
import assert from 'node:assert/strict'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
const args = process.argv.slice(2)
const root = args.find((a) => a.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const gpu = args.includes('--webgl'),
  engine = gpu ? 'webgl' : 'cpu'
const out = '.cache/hn/qa-' + engine
const only = args.find((s) => s.startsWith('--only='))?.slice(7)
const read = async (file) => JSON.parse(await readFile(file, 'utf8'))
const cells = await read('src/data/structures.json')
const cases = Object.fromEntries(
  await Promise.all(
    ['head', 'face', 'cervical', 'brain', 'neck-mr'].map(async (id) => {
      const d = await read('src/data/datasets/' + id + '.json')
      return [
        id,
        { ...d, ...(await read('public/' + d.manifest)), cells: cells.filter((s) => s.dataset === id) },
      ]
    }),
  ),
)
await mkdir(out, { recursive: true })
const browser = await chromium.launch({
  args: [
    '--no-sandbox',
    ...(gpu ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-gpu']),
  ],
})
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  serviceWorkers: 'block',
  reducedMotion: 'reduce',
})
if (gpu) await page.addInitScript(() => localStorage.setItem('anato.v1.renderer', '"gpu"'))
const report = {
  root,
  utc: new Date().toISOString(),
  browser: browser.version(),
  engine,
  renderers: {},
  errors: [],
  checks: [],
  captures: [],
}
page.setDefaultTimeout(gpu ? 65000 : 18000)
page.on('pageerror', (err) => report.errors.push(err.message))
page.on('console', (m) => {
  if (m.type() === 'error') report.errors.push(m.text().slice(0, 350))
})
page.on('response', (r) => {
  if (r.status() >= 400) report.errors.push(r.status() + ' ' + r.url())
})
page.on('request', (r) => {
  if (/^https?:/.test(r.url()) && (!r.url().startsWith(root) || r.method() !== 'GET'))
    report.errors.push(r.method() + ' ' + r.url())
})
const loc = (s) => page.locator(s).first()
const click = (s) => loc(s).click()
const see = (s) => loc(s).waitFor({ state: 'visible' })
const attr = (s, k) => loc(s).getAttribute('data-' + k)
const frames = () =>
  page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  )
const ready = '.app[data-ready=yes][data-quality=full]'
const pass = (stage, text) => {
  report.checks.push({ stage, text })
  console.log('PASS', stage, text)
}
const shot = async (name, hover = false) => {
  if (!hover) await page.mouse.move(2, 2)
  await frames()
  await page.screenshot({ path: out + '/' + name + '.png', animations: 'disabled' })
  report.captures.push(name + '.png')
}
const download = async (s, name) => {
  const file = page.waitForEvent('download')
  await click(s)
  const path = out + '/' + name + '.png'
  await (await file).saveAs(path)
  const data = await readFile(path)
  assert.equal(data.toString('ascii', 1, 4), 'PNG')
  assert.ok(data.length > 12000)
  report.captures.push(name + '.png')
}
async function open(id) {
  const d = cases[id]
  await click('#dataset')
  await click('#dataset-' + id)
  await see(ready + ' .scan[data-highlight="' + d.initialLabel + '"]')
  await see('[data-handle=slide]')
  if (gpu) {
    await see('.scan[data-engine=cornerstone][data-quality=full]')
    await see('.stage3 canvas[data-engine=cornerstone]')
  } else await see('.cpu-model')
  report.renderers[id] = gpu ? 'Cornerstone3D / WebGL 2 (SwiftShader)' : 'CPU'
  await frames()
  return d
}
async function cut(d, id) {
  const plane = d.planes.find((p) => p.id === id)
  await click('#standard')
  await click('[data-plane="' + id + '"]')
  await see('[data-section="' + id + '"]')
  const k = { axial: 2, coronal: 1, sagittal: 0 }[plane.axis]
  await see('.scan[data-drawn="' + plane.point[k] + '"][data-highlight="' + plane.anchor + '"]')
  if (
    !(await loc('#leaders')
      .getAttribute('aria-pressed')
      .then((x) => x === 'true'))
  )
    await click('#leaders')
  await see('.scan:not([data-leaders=""])')
  assert.ok((await attr('.treescroll', 'in-slice')).split(',').includes(String(plane.anchor)))
  await frames()
}
async function guide(name) {
  await click('#show-map')
  await see('.diagram [data-segment]')
  await see('[data-guide] sup button')
  assert.equal(await page.locator('[data-guide]:not(:has(sup button))').count(), 0)
  await shot(name)
  await click('#show-item')
}
async function point(d, id, angle) {
  const dr = angle !== undefined
  const p = Array.isArray(id) ? id : d.objects.find((o) => o.id === id).point
  const [u, v, n] = dr ? [angle === 0 ? 0 : 1, 2, null] : d.initialAxis === 'sagittal' ? [1, 2, 0] : [0, 1, 2]
  const selector = dr ? '.film-canvas[data-angle="' + angle + '"]' : '.scan[data-drawn="' + p[n] + '"]'
  await see(selector)
  await frames()
  const b = await loc(selector).boundingBox()
  const gap = Math.min(30, 0.065 * Math.min(b.width, b.height))
  const scale = Math.min(
    (b.width - (dr ? 32 : gap)) / (d.spacing[u] * d.dims[u]),
    (b.height - (dr ? 42 : gap)) / (d.spacing[v] * d.dims[v]),
  )
  const delta = (i) => ((d.dims[i] - 1) / 2 - p[i]) * d.spacing[i] * scale
  return [b.x + b.width / 2 + delta(u), b.y + b.height / 2 + delta(v)]
}
async function study() {
  const head = await open('head')
  await cut(head, 'brain-ax')
  assert.equal(await attr('.scan', 'width'), '80')
  assert.equal(await attr('.scan', 'level'), '40')
  await shot('m1-01-head-brain')
  await cut(head, 'base-bone')
  assert.equal(await attr('.scan', 'width'), '2800')
  await shot('m1-02-head-bone')
  await cut(head, 'frontal-sinus')
  await shot('m1-03-frontal-sinus')
  pass(1, 'CT head: linked brain 80/40 and bone 2800/600, frontal sinus coronal view')
  const face = await open('face')
  await cut(face, 'maxillary-sinuses')
  await shot('m1-04-maxillary')
  await guide('m4-01-ct-guide')
  const xy = await point(face, face.planes.find((p) => p.id === 'maxillary-sinuses').point)
  await page.mouse.move(...xy)
  await see('.slice-tip')
  assert.match(await loc('.slice-tip').innerText(), /Xoang hàm trên/)
  await shot('m1-05-hover', true)
  await page.mouse.click(...xy)
  await see('.scan[data-highlight="5"]')
  await click('#surface-toggle')
  await see('[data-pin=left-angle]')
  assert.equal(await page.locator('[data-pin]').count(), 3)
  await shot('m1-06-landmarks')
  for (const m of face.landmarks) {
    await click('[data-pin="' + m.id + '"]')
    await see('.scan[data-drawn="' + m.point[2] + '"][data-highlight="' + m.anchor + '"]')
  }
  await click('#surface-toggle')
  for (const id of ['upper-arch', 'c1-c2', 'laryngeal-air', 'carotids']) {
    await cut(face, id)
    await shot('m1-07-' + id)
  }
  pass(
    1,
    'CT face: maxillary sinus hover/click, slice list, three landmark jumps, teeth, atlas and axis, larynx and carotids',
  )
  const neck = await open('cervical')
  await cut(neck, 'c1-c2')
  await shot('m1-08-neck')
  await cut(neck, 'thyroid')
  await shot('m1-09-thyroid')
  pass(1, 'Existing neck CT: C1 and C2 plus thyroid remain accessible')
  const brain = await open('brain')
  await cut(brain, 'ganglia-thalamus')
  await shot('m2-01-ganglia-thalamus')
  await guide('m4-02-mri-guide')
  await cut(brain, 'lateral')
  await shot('m2-02-ventricles')
  await click('#compare')
  await see('[data-pane=match] .scan[data-modality="MRI T2"][data-leaders=""][data-highlight="0"]')
  assert.equal(await attr('[data-pane=slice] .scan', 'drawn'), await attr('[data-pane=match] .scan', 'drawn'))
  await shot('m2-03-t1-t2')
  await click('#pair')
  pass(2, 'T1 basal ganglia, thalami and ventricles, linked T2 without automatic label transfer')
  const mr = await open('neck-mr')
  for (const id of ['cord', 'body-c2', 'discs']) {
    await cut(mr, id)
    assert.equal(Number(await attr('.scan', 'drawn')) % 3, 0)
    assert.equal(await attr('.scan', 'modality'), 'MRI SE 3500-106')
    await shot('m2-04-' + id)
  }
  await click('#mpr')
  const discIndex = mr.planes.find((p) => p.id === 'discs').point[0]
  await see('[data-pane=sagittal] .scan[data-drawn="' + discIndex + '"]')
  await see('[data-pane=axial] .scan')
  await see('[data-pane=coronal] .scan')
  await shot('m2-05-neck-mpr')
  await click('#pair')
  pass(2, 'Neck MRI: three sections at original sagittal coordinates, MPR and calibrated series name')
}
async function films() {
  for (const id of ['head', 'face', 'cervical']) {
    const d = await open(id)
    await click('#xray')
    await see('.film-canvas[data-angle="0"]')
    await click('#leaders')
    for (const view of d.projectionViews) {
      await click('#angle-' + view.angle)
      await see('.film-canvas[data-angle="' + view.angle + '"]:not([data-leaders=""])')
      await see('[data-film-step]')
      const leaders = (await attr('.film-canvas', 'leaders')).split(',').map(Number)
      assert.ok(leaders.length && leaders.every((n) => view.labels.includes(n)))
      assert.equal(await loc('.tree .small-count').innerText(), String(view.labels.length))
      await click('[data-film-step]')
      await frames()
      assert.ok(view.labels.includes(Number(await attr('.film-canvas', 'highlight'))))
      await shot('m3-' + id + '-' + view.angle)
    }
    await click('#angle-45')
    await see('.film-canvas[data-angle="45"][data-leaders=""][data-highlight="0"]')
    assert.equal(await page.locator('[data-film-step],.tree-row,#practice-film').count(), 0)
    await loc('.film .image-area').hover()
    assert.equal(await page.locator('.film .slice-tip').count(), 0)
    if (id === 'face') await shot('m3-no-oblique-labels')
    pass(
      3,
      id + ': view-specific markers, filtered label list, leader lines, checklist and empty oblique overlay',
    )
    await click('#angle-90')
    await click('#leaders')
    const key = d.projectionViews[1].practice.at(-1)
    const xy = await point(d, key, 90)
    await page.mouse.move(...xy)
    await see('.film .slice-tip')
    await page.mouse.click(...xy)
    if (await loc('.ray-choice').isVisible()) await click('.ray-choice > button')
    await frames()
    assert.ok(d.projectionViews[1].labels.includes(Number(await attr('.film-canvas', 'highlight'))))
    pass(3, id + ': real detector hover and pick at labelled voxel anchor')
  }
}
async function quizScan(id) {
  const d = await open(id)
  const name = d.cells.find((c) => c.id === d.initialLabel)
  const xy = await point(d, name.id)
  await click('#note')
  await page.mouse.click(...xy)
  await loc('#note-text').fill('Mốc ôn tập')
  await page.keyboard.press('Enter')
  await see('[data-marks="1"]')
  await click('#leaders')
  await see('.scan:not([data-leaders=""])')
  await download('.export-slice', 'm4-' + id + '-export')
  await click('#layers-menu')
  await click('#self-here')
  await see('#guess')
  await page.mouse.click(...(await point(d, name.id)))
  await see('.read-pin')
  assert.equal(await attr('.overlay', 'marks'), '0')
  await loc('#guess').fill(name.vi)
  await click('#grade-point')
  await see('.response strong')
  assert.match(await loc('.response strong').innerText(), /Chính xác/)
  await shot('m4-' + id + '-self')
  await click('#ask')
  await see('.answer')
  await click('#ask-locate')
  await see('.ask-target')
  const prompt = await loc('.ask-target').innerText()
  const asked = d.cells.find((c) => c.vi === prompt)
  assert.ok(asked, prompt)
  await page.mouse.click(...(await point(d, asked.id)))
  await click('#grade-point')
  await see('#spot-next')
  assert.match(await loc('.response strong').innerText(), /Chính xác/)
  await shot('m4-' + id + '-ask')
  await click('#exam')
  await click('#begin-exam')
  await see('[role=timer]')
  await shot('m4-' + id + '-exam')
  const count = Math.min(d.cells.length, 10)
  for (let i = 0; i < count; i++) {
    await see('[data-practice=exam] progress[value="' + i + '"]')
    const text = await loc('.ask-target').innerText()
    const obj = d.cells.find((s) => s.vi === text)
    assert.ok(obj, text)
    await page.mouse.click(...(await point(d, obj.id)))
    await click('#grade-point')
  }
  await see('#exam-result')
  assert.ok((await loc('#exam-result').innerText()).includes(count + ' / ' + count))
  await shot('m4-' + id + '-results')
  await click('#explore')
  pass(
    4,
    id +
      ': native note, PNG, hidden self-read, correct free-text guess, ask and ' +
      count +
      '/' +
      count +
      ' using actual mask centres',
  )
}
async function quizFilm() {
  const d = await open('cervical')
  await click('#xray')
  await click('#angle-90')
  await see('.film-canvas[data-angle="90"]')
  await click('[data-film-step]')
  await click('#film-note')
  const p = await point(d, 4, 90)
  await page.mouse.move(p[0] - 84, p[1] - 54)
  await page.mouse.down()
  await page.mouse.move(...p, { steps: 5 })
  await page.mouse.up()
  await loc('#film-text').fill('Mốc ôn tập C4')
  await click('#film-save')
  await see('.film-canvas[data-notes="1"]')
  await click('#angle-0')
  await see('.film-canvas[data-angle="0"][data-notes="0"]')
  await click('#angle-90')
  await see('.film-canvas[data-angle="90"][data-notes="1"]')
  await click('#leaders')
  await see('.film-canvas:not([data-leaders=""])')
  await shot('m4-drr-note')
  await download('.film [title*="PNG"]', 'm4-drr-export')
  await click('#practice-film')
  await see('[data-film-practice="ask"]')
  await see('.film-canvas[data-angle="90"][data-highlight="0"][data-leaders=""]:not([data-notes])')
  assert.equal(await page.locator('[data-pane="3d"],#angle,#film-note,.tree-row').count(), 0)
  await loc('.film .image-area').hover()
  await page.mouse.wheel(0, -100)
  await page.keyboard.press('r')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('1')
  await frames()
  assert.equal(await attr('.film-canvas', 'angle'), '90')
  const answer = async () => {
    const name = await loc('.ask-target').innerText()
    const obj = d.cells.find((s) => s.vi === name)
    assert.ok(obj, name)
    assert.equal(await attr('.film-canvas', 'highlight'), '0')
    await page.mouse.click(...(await point(d, obj.id, 90)))
    await see('#film-grade:enabled')
    assert.equal(await page.locator('.slice-tip,.ray-choice').count(), 0)
    await click('#film-grade')
    return obj
  }
  const chosen = await answer()
  await see('#film-next')
  assert.match(await loc('.response strong').innerText(), /Chính xác/)
  assert.equal(await attr('.film-canvas', 'highlight'), String(chosen.id))
  await shot('m4-drr-ask')
  await click('#film-self')
  await page.mouse.click(...(await point(d, 4, 90)))
  await loc('#film-guess').fill(d.cells.find((s) => s.id === 4).latin)
  await click('#film-grade')
  await see('#film-next')
  assert.match(await loc('.response strong').innerText(), /Chính xác/)
  await shot('m4-drr-self')
  await click('#film-exam')
  await click('#film-start')
  await see('.clock')
  await shot('m4-drr-exam')
  const size = d.projectionViews[1].practice.length
  for (let i = 0; i < size; i++) await answer()
  await see('#film-score')
  assert.ok((await loc('#film-score').innerText()).includes(size + ' / ' + size))
  await shot('m4-drr-results')
  await click('#film-back')
  await see('.film-canvas[data-notes="1"]')
  await click('#film-undo')
  await see('.film-canvas[data-notes="0"]')
  const state = await page.evaluate(() =>
    Object.keys(localStorage).filter((k) => k.startsWith('anato.v1.drr.')),
  )
  assert.ok(state.some((k) => k.includes('notes.cervical.') && k.endsWith('.90')))
  assert.ok(state.some((k) => k.includes('review.cervical.') && k.endsWith('.90')))
  pass(
    4,
    'DRR: angle-locked notes, arrow, PNG, undo, blind mode, multi-ray grade, self-read Latin, ' +
      size +
      '/' +
      size +
      ' timed test, separate local keys',
  )
}
async function phone() {
  await page.setViewportSize({ width: 390, height: 844 })
  await open('head')
  await click('#xray')
  await see('.film-canvas[data-angle="0"]')
  await shot('m3-phone')
  await click('#quiz')
  await see('[data-film-practice=ask]')
  await click('.pick-on-film')
  await see('.film-canvas[data-angle="0"][data-highlight="0"]')
  await loc('.film .image-area').click()
  await see('#film-grade:enabled')
  await shot('m4-phone')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  pass(4, '390px: DRR quiz, pick and return to panel without horizontal page scroll')
}
try {
  await page.goto(root, { waitUntil: 'domcontentloaded' })
  await see(ready + ' .scan[data-drawn="114"]')
  await page.evaluate(() => document.fonts.ready)
  if (!only || only === 'study') await study()
  if (!only || only === 'films') await films()
  if (!only || only === 'scans') {
    await quizScan('head')
    await quizScan('neck-mr')
  }
  if (!only || only === 'quiz') await quizFilm()
  if (!only || only === 'phone') await phone()
  assert.deepEqual(report.errors, [])
  report.passed = true
  console.log('PASS', engine, report.checks.length, 'checks;', report.captures.length, 'captures')
} catch (err) {
  report.failure = String(err)
  await page.screenshot({ path: out + '/failed-' + (only ?? 'all') + '.png', timeout: 7000 }).catch(() => {})
  throw err
} finally {
  await writeFile(out + '/' + (only ?? 'report') + '.json', JSON.stringify(report, null, 2) + '\n')
  await browser.close()
}
