// End-to-end tests of the production build. No dependency on a debug global or on synthetic masks.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
const args = process.argv.slice(2)
const root = args.find((x) => x.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const webgl = args.includes('--webgl'),
  record = args.includes('--record')
const through = Number(args.find((s) => s.startsWith('--through='))?.slice(10) ?? 3)
const online = new URL(root).hostname.endsWith('.github.io')
const engine = webgl ? 'webgl' : 'cpu'
const suffix = (online ? 'live-' : '') + engine
const dir = record && !webgl && !online ? 'docs/milestones/direct' : '.cache/direct-' + suffix
const readJSON = async (path) => JSON.parse(await readFile(path, 'utf8'))
const [questions, structures] = await Promise.all(
  ['quiz', 'structures'].map((n) => readJSON('src/data/' + n + '.json')),
)
const getItem = (ds, id) => structures.find((s) => s.dataset === ds && s.id === id)
const checks = [],
  errors = [],
  captures = []
const pass = (stage, test) => {
  checks.push({ stage, test })
  console.log('PASS', stage, test)
}
const refs = execFileSync(process.execPath, ['scripts/check-refs.mjs'], { encoding: 'utf8' }).trim()
console.log(refs)
const browser = await chromium.launch({
  args: [
    '--no-sandbox',
    ...(webgl ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-gpu']),
  ],
})
const freshPage = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  p.setDefaultTimeout(webgl || online ? 85000 : 25000)
  if (webgl) await p.addInitScript(() => localStorage.setItem('anato.v1.renderer', '"gpu"'))
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && (!r.url().startsWith(root) || r.method() !== 'GET'))
      errors.push(r.method() + ' ' + r.url())
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  return p
}
let p = await freshPage()
const loc = (s) => p.locator(s).first()
const click = (s) => loc(s).click()
const see = (s) => loc(s).waitFor({ state: 'visible' })
const attr = (s, key) => loc(s).getAttribute('data-' + key)
const key = (k) => p.keyboard.press(k)
const frames = () =>
  p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))))
const ready = '.app[data-quality=full][data-ready=yes]'
const start = async () => {
  await p.goto(root, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await loc(ready + ' .scan[data-drawn="114"]').waitFor({ timeout: 90000 })
  await see('[data-handle=slide]')
  await p.evaluate(() => document.fonts.ready)
  await frames()
  assert.equal(await p.locator('.cpu-model').count(), webgl ? 0 : 1)
}
async function shot(name) {
  await p.mouse.move(3, 3)
  await frames()
  await p.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled' })
  captures.push(name + '.png')
}
async function box(s) {
  const b = await loc(s).boundingBox()
  assert.ok(b, s)
  return b
}
async function drag(s, x, y, a, b) {
  const r = await box(s)
  await p.mouse.move(r.x + r.width * x, r.y + r.height * y)
  await p.mouse.down()
  await p.mouse.move(r.x + r.width * a, r.y + r.height * b, { steps: 5 })
  await p.mouse.up()
  await frames()
}
async function region(id) {
  const d = JSON.parse(await readFile('src/data/datasets/' + id + '.json', 'utf8'))
  await click('#dataset')
  await click('#dataset-' + id)
  await loc(ready + ' .scan[data-highlight="' + d.initialLabel + '"]').waitFor({ timeout: 90000 })
  await see('[data-handle=slide]')
  await frames()
  return d
}
async function m1() {
  await loc('.image-area').hover({
    position: await box('.image-area').then(({ width, height }) => ({ x: width * 0.51, y: height * 0.45 })),
  })
  await see('.slice-tip')
  assert.match(await loc('.slice-tip').innerText(), /Động mạch chủ[\s\S]*Aorta[\s\S]*Tim mạch/)
  assert.equal(await attr('.scan', 'hover'), '8')
  await p.mouse.down()
  await p.mouse.up()
  await see('#unlock')
  assert.equal(await loc('.marker-label').innerText(), 'Động mạch chủ')
  await click('#unlock')
  assert.equal(await attr('.scan', 'highlight'), '0')
  await key('r')
  await click('#leaders')
  await see('.slice-heading')
  const members = await attr('.treescroll', 'in-slice')
  assert.ok((await attr('.scan', 'leaders')).split(',').includes('8'))
  assert.equal(await p.locator('.tree-row').count(), members.split(',').length)
  await shot('m1-labels')
  await click('[data-item="32"] .tree-label')
  await see('.scan[data-highlight="32"][data-drawn="114"]')
  assert.equal(await loc('.article h1').innerText(), 'Tâm thất phải')
  assert.equal(await loc('.marker-label').innerText(), 'Tâm thất phải')
  await key('PageUp')
  assert.notEqual(await attr('.treescroll', 'in-slice'), members)
  await key('PageDown')
  assert.equal(await attr('.treescroll', 'in-slice'), members)
  pass(
    1,
    'Film hover (VI / Latin / system), lock, release, interior slice anchor, 3D name, physical scroll and slice-specific list',
  )
  await click('#layers-menu')
  await click('#layer-fill')
  await see('.scan[data-layer=fill]')
  await loc('#label-opacity').press('ArrowLeft')
  await click('#category-bone')
  assert.ok(!(await attr('.treescroll', 'in-slice')).split(',').includes('23'))
  await shot('m1-filters')
  await click('#layer-off')
  await see('.scan[data-layer=off]')
  await click('#layer-outline')
  await key('Escape')
  await key('l')
  await see('.scan[data-highlight="0"][data-leaders=""]')
  await key('l')
  await click('.tree-switch button:first-child')
  const branch = loc('.branch:has([data-item="31"]) .branch-row [role=checkbox]')
  await branch.click()
  assert.equal(await branch.getAttribute('aria-checked'), 'false')
  await branch.click()
  assert.equal(await branch.getAttribute('aria-checked'), 'true')
  await key('r')
  pass(1, 'Three overlay modes, opacity, groups, organ branch, no callouts while names are hidden')
  await click('#xray')
  await see('.film-canvas[data-angle="0"]')
  await click('#leaders')
  await see('.film-canvas:not([data-leaders=""])')
  await shot('m1-projection')
  await click('#leaders')
  await loc('.film .image-area').click()
  await see('.ray-choice')
  assert.ok((await p.locator('.ray-choice > button').count()) > 1)
  await click('.ray-choice > button')
  await click('#pair')
  await key('r')
  pass(1, 'Projected detector rays, multi-structure pick and CT-derived DRR labels')
}
async function standard(id) {
  await click('#standard')
  await click('[data-plane="' + id + '"]')
  await see('[data-section="' + id + '"]')
  await frames()
}
async function m2() {
  await standard('four-chamber')
  const ids = (await attr('.treescroll', 'in-slice')).split(',')
  for (const id of [7, 31, 32, 33, 34]) assert.ok(ids.includes(String(id)), id + ' not in ' + ids)
  assert.equal(await attr('.scan', 'highlight'), '31')
  assert.match(await loc('.angles').innerText(), /30°.*4°/)
  await click('#layers-menu')
  await click('#category-bone')
  if (await p.locator('#category-msk').count()) await click('#category-msk')
  await key('Escape')
  await click('#leaders')
  await shot('m2-heart')
  await click('.article [data-term="33"]')
  assert.equal(await attr('.scan', 'highlight'), '33')
  assert.equal(await loc('.article h1').innerText(), 'Tâm nhĩ trái')
  await standard('short-axis')
  await click('#show-map')
  await see('.diagram path[data-segment="31"]')
  await see('[data-guide="31"] sup button')
  assert.equal(await p.locator('[data-guide]:not(:has(sup button))').count(), 0)
  await shot('m2-map')
  await click('[data-guide="31"] > button')
  assert.equal(await loc('.article h1').innerText(), 'Tâm thất trái')
  pass(
    2,
    'Four chambers, angled short axis, inline VI link, active mask diagram and section-specific referenced prompts',
  )
  await standard('aorta')
  await click('#surface-toggle')
  await see('[data-pin=xiphoid]')
  assert.equal(await p.locator('[data-pin]').count(), 3)
  await click('[data-pin=sternal-angle]')
  await see('.scan[data-drawn="145"]')
  await shot('m2-landmarks')
  await click('#standard')
  await click('[data-landmark=interspace]')
  await see('.scan[data-drawn="79"]')
  assert.equal(await attr('.scan', 'highlight'), '0')
  pass(2, 'Three projected surface markers, sternal plane and unlabelled space between two rib anchors')
  for (const [ds, cut] of [
    ['abdomen', 'hilum'],
    ['cervical', 'c-spine'],
    ['knee', 'medial'],
    ['brain', 'basal-ganglia'],
  ]) {
    const d = await region(ds)
    await standard(cut)
    const plane = d.planes.find((p) => p.id === cut)
    assert.equal(await attr('.scan', 'highlight'), String(plane.anchor))
    await click('#leaders')
    await see('.scan:not([data-leaders=""])')
    assert.ok((await attr('.treescroll', 'in-slice')).split(',').includes(String(plane.anchor)))
    await shot('m2-' + ds)
  }
  pass(
    2,
    'Hepatic hilum, cervical spine, partial medial meniscus and basal ganglia: actual preset navigation and matching ID',
  )
  await click('#compare')
  await see('[data-pane=match] .scan[data-modality="MRI T2"][data-leaders=""][data-highlight="0"]')
  const matchCredit = '[data-pane=match] + .image-credit'
  assert.equal(await p.locator(matchCredit + ' [data-projected-credit]').count(), 0)
  await click('.project-labels')
  await see('[data-pane=match] .scan:not([data-leaders=""])')
  await click(matchCredit + ' summary')
  await see(matchCredit + ' [data-projected-credit=brain]')
  const details = await loc(matchCredit + ' .credit-content').innerText()
  assert.match(details, /Koutsouvelis/)
  assert.match(details, /Manera/)
  await click(matchCredit + ' summary')
  await loc('[data-pane=match] .image-area').hover()
  await p.mouse.wheel(0, 100)
  await see('[data-pane=match] .scan[data-drawn="77"]')
  assert.equal(await attr('[data-pane=slice] .scan', 'drawn'), '77')
  assert.equal(
    await attr('[data-pane=slice] .scan', 'highlight'),
    await attr('[data-pane=match] .scan', 'highlight'),
  )
  await shot('m2-compare')
  pass(2, 'T1/T2 linked scroll; no T2 mask until explicit label transfer with a warning and both credits')
  await region('thorax')
}
// Place a real pointer at a known RAS+ voxel. Reproject independently of
// React; test the deployed mouse handlers, the mask and the scoring together.
async function project(ds, point, zoom = 1) {
  const d = await readJSON('src/data/datasets/' + ds + '.json')
  const { dims, spacing, objects } = await readJSON('public/' + d.manifest)
  const [u, v, n] =
    d.initialAxis === 'sagittal' ? [1, 2, 0] : d.initialAxis === 'coronal' ? [0, 2, 1] : [0, 1, 2]
  const voxel = Array.isArray(point) ? point : objects.find((o) => o.id === point).point
  const scan = '.scan[data-drawn="' + voxel[n] + '"]'
  await see(ready + ' ' + scan)
  await frames()
  const b = await box(scan)
  const gap = Math.min(30, 0.065 * Math.min(b.width, b.height))
  const scale =
    zoom * Math.min((b.width - gap) / (spacing[u] * dims[u]), (b.height - gap) / (spacing[v] * dims[v]))
  const disp = (i) => ((dims[i] - 1) / 2 - voxel[i]) * spacing[i] * scale
  const x = b.x + b.width / 2 + disp(u),
    y = b.y + b.height / 2 + disp(v)
  assert.ok(x > b.x && x < b.x + b.width && y > b.y && y < b.y + b.height)
  return [x, y]
}
const currentExam = () => p.evaluate(() => JSON.parse(localStorage.getItem('anato.v1.atlas.exam.v1')))
const review = () => p.evaluate(() => JSON.parse(localStorage.getItem('anato.v1.review')))
async function concealed() {
  await see('.scan[data-highlight="0"][data-hover="0"][data-leaders=""]')
  for (const s of [
    '[data-pane="3d"]',
    '.marker-label',
    '.cursor-name',
    '.slice-tip',
    '.tree-row',
    '#leaders',
    '#standard',
    '.export-slice',
    '#marks',
    '#arrow',
    '#note',
    '[data-pin]',
    '.plane-name',
    '.response',
  ]) {
    assert.equal(await p.locator(s + ':visible').count(), 0, 'unwanted clue: ' + s)
  }
  assert.equal(await attr('.overlay', 'marks'), '0')
}
async function pin(ds, point) {
  const [x, y] = await project(ds, point)
  await p.mouse.move(x, y)
  await concealed()
  await p.mouse.click(x, y)
  await see('.read-pin')
  await concealed()
}
async function practice() {
  await click('#leaders')
  await click('#layers-menu')
  await click('#self-here')
  await see('#guess')
  assert.ok(await loc('#grade-point').isDisabled())
  await key('l')
  await key('Control+k')
  await pin('thorax', 8)
  await loc('#guess').fill('dong mach chu')
  await shot('m3-self')
  await click('#grade-point')
  await see('.scan[data-highlight="8"]')
  await see('.marker-label')
  assert.match(await loc('.response strong').innerText(), /Chính xác: Động mạch chủ/)
  assert.equal((await review())['thorax-8'].hits, 1)
  await shot('m3-reveal')
  await click('#another-point')
  await pin('thorax', [2, 2, 114])
  await click('#grade-point')
  await see('#another-point')
  assert.match(await loc('.spot').innerText(), /Không tính điểm/)
  assert.equal(Object.keys(await review()).length, 1)
  pass(
    3,
    'Unaided self-read at the aorta, accent-free answer, 3D and references after reveal, unlabelled pixel not graded',
  )
  await click('#ask')
  await click('#ask-name')
  await see('.answers button')
  const id = Number(await attr('.scan', 'highlight'))
  assert.ok(id > 0)
  const name = getItem('thorax', id).vi
  const answer = await p
    .locator('.answer')
    .evaluateAll(
      (buttons, target) => buttons.findIndex((b) => b.textContent.slice(1).trim() === target),
      name,
    )
  assert.ok(answer >= 0)
  await p.locator('.answer').nth(answer).click()
  await see('#quiz-next')
  assert.match(await loc('.response strong').innerText(), /Chính xác/)
  await click('#ask-locate')
  await see('.ask-target')
  const what = await loc('.ask-target').innerText()
  const target = structures.find((i) => i.dataset === 'thorax' && i.vi === what)
  assert.ok(target, what)
  await pin('thorax', target.id)
  await shot('m3-ask')
  await click('#grade-point')
  await see('#spot-next')
  assert.match(await loc('.response strong').innerText(), /Chính xác/)
  await click('#spot-next')
  const prompt = await loc('.ask-target').innerText()
  const obj = structures.find((i) => i.dataset === 'thorax' && i.vi === prompt)
  const m = await readJSON('public/volumes/thorax/manifest.json')
  await pin('thorax', [1, 1, m.objects.find((o) => o.id === obj.id).point[2]])
  await click('#grade-point')
  await see('#spot-next')
  assert.match(await loc('.response strong').innerText(), /Chưa đúng/)
  assert.equal(await attr('.scan', 'highlight'), String(obj.id))
  assert.equal((await review())['thorax-' + obj.id].streak, 0)
  pass(
    3,
    'Ask me: name outlined region, point at the correct structure, miss on background, see correction and review schedule',
  )
}
async function exam() {
  await click('#exam')
  await loc('#mixed-exam').check()
  await click('#begin-exam')
  await see('[role=timer]')
  let e = await currentExam()
  const ids = e.ids
  const cases = new Set()
  assert.equal(ids.length, 10)
  assert.equal(new Set(ids).size, 10)
  const answers = []
  for (const [index, id] of ids.entries()) {
    if (index === 2) {
      await start()
      await click('#quiz')
      await click('#exam')
      await click('#resume-exam')
      assert.deepEqual(await currentExam(), e)
    }
    const q = questions.find((row) => row.id === id)
    cases.add(q.dataset)
    await see(ready + ' [data-practice=exam] progress[value="' + index + '"]')
    assert.equal(await loc('.ask-target').innerText(), getItem(q.dataset, q.answer).vi)
    assert.ok(await loc('#grade-point').isDisabled())
    await concealed()
    if (index % 2 === 0) {
      await pin(q.dataset, q.answer)
      if (index === 0) await shot('m3-exam')
      await click('#grade-point')
      answers.push(q.answer)
    } else {
      await click('#skip-item')
      answers.push(-1)
    }
    e = await currentExam()
    assert.deepEqual(e.picks, answers)
    assert.deepEqual(e.ids, ids)
  }
  await see('#exam-result')
  assert.equal(cases.size, Math.min(ids.length, new Set(questions.map((q) => q.dataset)).size))
  assert.match(await loc('#exam-result').innerText(), /5 \/ 10/)
  assert.equal(await p.locator('[data-result]').count(), 10)
  const record = await review()
  for (let i = 0; i < ids.length; i++) assert.equal(record[ids[i]].streak > 0, i % 2 === 0)
  await shot('m3-result')
  await click('[data-result="' + ids[1] + '"]')
  await see(ready + ' .response')
  assert.equal(await attr('.scan', 'highlight'), String(questions.find((row) => row.id === ids[1]).answer))
  await click('#retry-wrong')
  await see(ready + ' [role=timer]')
  const retry = await currentExam()
  assert.deepEqual(new Set(retry.ids), new Set(ids.filter((_, i) => i % 2)))
  pass(
    3,
    'Randomized exam balanced by study, masks scored by native ID, reload/resume, inspect a result, retry only misses',
  )
  // Advance the clock, not application state. Timeout must grade all remaining
  // questions once, even if the user is interacting with the image.
  const due = retry.until + 1000
  await p.clock.setFixedTime(new Date(due))
  await see('#exam-result')
  const finished = await currentExam()
  assert.equal(finished.ended, due)
  assert.ok(finished.picks.length === 5 && finished.picks.every((v) => v === -1))
  assert.match(await loc('#exam-result').innerText(), /0 \/ 5/)
  const later = await review()
  for (const id of retry.ids) {
    assert.equal(later[id].trials, record[id].trials + 1)
    assert.equal(later[id].due, due + 600000)
  }
  pass(
    3,
    'Exam expiration closes the attempt, unsubmitted items reappear after ten minutes with exactly one additional trial',
  )
}
async function measurements() {
  await start()
  await click('#show-measure')
  await see('#practice-mpa')
  await click('#practice-mpa')
  await see('.scan[data-drawn="131"][data-layer=off]')
  assert.equal(await loc('#line-mm').innerText(), 'Chưa đo')
  await p.mouse.move(...(await project('thorax', [112.5, 112, 131], 1.75)))
  await p.mouse.down()
  await p.mouse.move(...(await project('thorax', [95.5, 112, 131], 1.75)), { steps: 6 })
  await p.mouse.up()
  await see('[data-marks="1"]')
  const line = parseFloat(await loc('#line-mm').textContent())
  assert.ok(Math.abs(line - 25.5) < 0.9, 'calibrated line ' + line)
  assert.match(await loc('.measure-guide').innerText(), /29 mm.*27 mm/)
  await see('[data-measure-guide=mpa] sup button')
  await shot('m3-measure')
  await key('ArrowUp')
  await see('.scan[data-drawn="132"]')
  assert.equal(await p.locator('#line-mm').count(), 0)
  await key('ArrowDown')
  assert.equal(parseFloat(await loc('#line-mm').textContent()), line)
  await click('#practice-ctr')
  await p.waitForFunction(() => document.querySelector('.pa-image img')?.naturalWidth === 1440)
  await see('.pa-credit')
  assert.match(await loc('.pa-credit').innerText(), /Häggström/)
  assert.match(await loc('.ctr-tools').innerText(), /0,42–0,50/)
  const film = '.pa-image'
  await drag(film, 0.345, 0.687, 0.749, 0.778)
  assert.equal(await attr('#ctr', 'value'), null)
  await drag(film, 0.063, 0.732, 0.944, 0.732)
  await see('#ctr[data-value]')
  const ratio = Number(await attr('#ctr', 'value'))
  assert.ok(Math.abs(ratio - 0.404 / 0.881) < 0.01, 'CTR ' + ratio)
  await shot('m3-pa')
  const handle = '[data-line=A][data-end=b]'
  await loc(handle).press('Shift+ArrowRight')
  assert.ok(Number(await attr('#ctr', 'value')) > ratio)
  const r = await box(handle)
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2)
  await p.mouse.down()
  await p.mouse.move(r.x - 15, r.y + 4, { steps: 6 })
  await p.mouse.up()
  assert.ok(Number(await attr('#ctr', 'value')) < ratio)
  await click('#clear-widths')
  await loc(film).focus()
  for (const k of [
    'Enter',
    'Shift+ArrowRight',
    'Enter',
    'ArrowDown',
    'Enter',
    'Shift+ArrowLeft',
    'Shift+ArrowLeft',
    'Enter',
  ])
    await key(k)
  assert.equal(Number(await attr('#ctr', 'value')), 0.5)
  await key('Escape')
  await see('#show-measure')
  pass(
    3,
    'CT physical distance and slice isolation; attributed PA, transverse CTR, drag, keyboard and endpoint correction',
  )
}
async function notes() {
  await key('r')
  await see('.scan[data-drawn="114"]')
  await click('#layers-menu')
  await click('#category-bone')
  await key('Escape')
  await click('#leaders')
  await see('.scan:not([data-leaders=""])')
  await click('#arrow')
  await drag('.image-area', 0.32, 0.34, 0.508, 0.457)
  await click('#note')
  const b = await box('.image-area')
  await p.mouse.click(b.x + b.width * 0.31, b.y + b.height * 0.31)
  await loc('#note-text').fill('Mốc ôn tập')
  await key('Enter')
  await see('[data-marks="2"]')
  await shot('m3-annotated')
  const down = p.waitForEvent('download')
  await click('.export-slice')
  const path = dir + '/m3-export.png'
  await (await down).saveAs(path)
  const png = await readFile(path)
  assert.equal(png.toString('ascii', 1, 4), 'PNG')
  assert.ok(png.readUInt32BE(16) >= 900 && png.readUInt32BE(20) > 900 && png.length > 30000)
  captures.push('m3-export.png')
  await start()
  await see('[data-marks="2"]')
  await click('#layers-menu')
  await click('#self-here')
  await see('#guess')
  await concealed()
  pass(
    3,
    'Native PNG download with references, labels, arrow and note; annotations persist but stay hidden during practice',
  )
}
async function small() {
  await p.setViewportSize({ width: 390, height: 844 })
  // MediaQueryList listeners close the desktop panel asynchronously. Wait
  // for the phone's actual question control instead of racing that resize.
  await frames()
  await see('#return-drill')
  await click('#return-drill')
  await see('.pick-on-film')
  await see('#guess')
  await loc('#guess').fill('Aorta')
  await click('.pick-on-film')
  await pin('thorax', 8)
  await shot('m3-phone')
  await click('#return-drill')
  assert.equal(await loc('#guess').inputValue(), 'Aorta')
  await click('#grade-point')
  await see('#another-point')
  assert.match(await loc('.response strong').innerText(), /Chính xác/)
  await click('#explore')
  await click('#open-right')
  await click('#show-measure')
  await click('#practice-ctr')
  await see('.pa-image img')
  for (const width of [320, 390, 768, 1024, 1366]) {
    await p.setViewportSize({ width, height: 844 })
    await frames()
    for (const selector of ['.pa-image', '.ctr-tools .pa-result', '#width-A', '#width-B']) {
      const r = await box(selector)
      assert.ok(r.x >= -1 && r.x + r.width <= width + 1, selector + ' overflows width ' + width)
    }
    const fits = await p.evaluate(
      () =>
        document.querySelector('dialog .modal-body').scrollWidth <=
        document.querySelector('dialog .modal-body').clientWidth + 1,
    )
    assert.ok(fits, 'PA dialog overflow ' + width)
  }
  await key('Escape')
  pass(
    3,
    'Phone self-read, preserve guess while picking a point, return to scored answer; PA dialog bounds at 320 to 1366 CSS pixels',
  )
}
try {
  await mkdir(dir, { recursive: true })
  await start()
  const from = Number(args.find((s) => s.startsWith('--from='))?.slice(7) ?? 1)
  if (from <= 1) await m1()
  if (through >= 2 && from <= 2) await m2()
  if (through >= 3) {
    if (from <= 3) {
      await practice()
      await exam()
      // The expiry test uses a frozen clock. Do not let that context or its
      // WebGL resources affect measurements, exports, or the phone viewport.
      await p.close()
      p = await freshPage()
    }
    if (from <= 4) await measurements()
    await notes()
    await small()
  }
  assert.deepEqual(errors, [])
  const report = {
    root,
    engine,
    chromium: browser.version(),
    from,
    through,
    recorded: new Date().toISOString(),
    refs,
    checks,
    captures,
    errors,
  }
  await writeFile(
    (record ? 'docs/qa/' : '.cache/') + 'direct-' + suffix + '.json',
    JSON.stringify(report, null, 2) + '\n',
  )
  console.log(
    'PASS',
    checks.length,
    'checks,',
    captures.length,
    'captures, no script, third-party request or HTTP error.',
  )
} catch (err) {
  console.error(err.message)
  console.error(
    errors,
    await p
      .locator('.app')
      .evaluate((e) => e.dataset)
      .catch(() => null),
  )
  await p.screenshot({ path: '.cache/direct-failure-' + suffix + '.png', timeout: 8000 }).catch(() => {})
  throw err
} finally {
  await browser.close()
}
