import { chromium } from 'playwright'
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises'
import assert from 'node:assert/strict'
const args = process.argv.slice(2)
const refs = JSON.parse(await readFile('src/data/references.json', 'utf8'))
const steps = JSON.parse(await readFile('src/data/checklist.json', 'utf8'))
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
async function openRegion(id) {
  const config = JSON.parse(await readFile('src/data/datasets/' + id + '.json', 'utf8'))
  await click('#dataset')
  await click('#dataset-' + id)
  await see(
    ready +
      ' .scan[data-drawn="' +
      config.initialPoint[2] +
      '"][data-highlight="' +
      config.initialLabel +
      '"]',
    90000,
  )
  await see(ready + ' [data-handle=slide]', 90000)
  await frames()
  return config
}
const both = (key) => loc('.scan').evaluateAll((list, key) => list.map((el) => el.dataset[key]), key)
async function faculty() {
  const learner = () =>
    page.evaluate(() => [
      localStorage.getItem('anato.v1.review'),
      localStorage.getItem('anato.v1.steps-thorax'),
    ])
  const before = await learner()
  const worksheet = await readFile('docs/REVIEW.md', 'utf8')
  const count = (worksheet.match(/^### \d+ · \[.*?#review\//gm) ?? []).length
  assert.ok(count > 0)
  const placed = async (key) => {
    await see('.faculty[data-entry="' + key + '"][data-placed=yes]', 90000)
    assert.equal(new URL(page.url()).hash, '#review/' + key)
    await frames()
  }
  const go = async (key) => {
    await page.evaluate((key) => {
      location.hash = '#review/' + key
    }, key)
    await placed(key)
  }
  await page.setViewportSize({ width: 1366, height: 768 })
  await click('#guide')
  await click('#review-start')
  await placed('structure/thorax/1')
  assert.equal(await attr('.scan', 'data-highlight'), '1')
  assert.equal(await loc('#slice').inputValue(), '160')
  assert.equal(await loc('#review-prev').isDisabled(), true)
  await click('#review-approved')
  await click('#review-skip')
  await placed('structure/thorax/2')
  await click('#review-next')
  await placed('structure/thorax/3')
  await click('#review-prev')
  await placed('structure/thorax/2')
  await go('structure/brain/9')
  await see('.scan[data-modality="MRI T1"][data-highlight="9"][data-drawn="61"]')
  await nextSlice()
  assert.match(await loc('.faculty h1').innerText(), /Hải mã phải/)
  // The centre is within the voxel grid, away from the right hippocampus.
  // A corner could fall in the letterbox and should not change selection.
  await pressAt('.image-area', 0.5, 0.5)
  await see('.review-fields [role=status]')
  assert.match(await loc('.faculty h1').innerText(), /Hải mã phải/)
  await click('#review-locate')
  await see('.scan[data-highlight="9"][data-drawn="61"]')
  await click('.faculty .sources summary')
  await see('.faculty .sources .refpt a')
  await click('.faculty .sources summary')
  await click('#review-revise')
  const comment = 'Thử ghi nhận xét: [1] <dòng 2>'
  await loc('#review-comment').fill(comment)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await placed('structure/brain/9')
  assert.equal(await loc('#review-comment').inputValue(), comment)
  assert.equal(await attr('#review-revise', 'aria-pressed'), 'true')
  assert.equal(await loc('.info-review .rail-h .small-count').innerText(), '2/' + count)
  const group = await loc('#review-group option').evaluateAll(
    (opts) => opts.find((o) => o.textContent.includes('Trắc nghiệm · Não'))?.value,
  )
  assert.ok(group)
  await loc('#review-group').selectOption(group)
  await see('.review-options')
  await loc('#review-entry').selectOption('quiz/brain-9')
  await placed('quiz/brain-9')
  assert.equal(await loc('.review-options li').count(), 4)
  assert.equal(await loc('.review-options li.right-answer').innerText(), 'Hải mã phải')
  assert.equal(await loc('#review-comment').inputValue(), '')
  await click('#review-approved')
  await click('.lang')
  assert.match(await loc('.faculty h1').innerText(), /Which structure/)
  await click('.lang')
  pass(
    'Faculty: guide, next/pending, fixed target, relocate, source locator, persistent verdicts and separate bilingual answers',
  )
  await go('case/pericardial')
  await see('.triplet [data-handle=slide]', 90000)
  await see('.case .response h3')
  assert.match(await loc('.case .response h3').innerText(), /Tràn dịch màng ngoài tim/)
  assert.equal(await attr('[data-pane=slice] .scan', 'data-highlight'), '2')
  assert.equal(await attr('[data-pane=reference] .scan', 'data-highlight'), '0')
  await click('#review-locate')
  await see('.case .response h3')
  await go('step/thorax/drr-ribs')
  await see('.film-canvas[data-angle="30"][data-highlight="24"]', 90000)
  await go('preset/liver')
  await see('.scan[data-drawn="223"][data-width="100"][data-level="70"]')
  await go('note/mri')
  await see('[data-pane=match] [data-modality="MRI T2"][data-drawn="94"]')
  assert.deepEqual(await both('modality'), ['MRI T1', 'MRI T2'])
  const download = page.waitForEvent('download')
  await click('#review-export')
  const exported = await download
  const file = await readFile(await exported.path(), 'utf8')
  assert.equal(exported.suggestedFilename(), 'AnatoSlice-review.md')
  assert.equal(file.match(/#review\//g)?.length, count)
  assert.ok(file.includes(root + '#review/structure/brain/9'))
  assert.ok(file.includes('Thử ghi nhận xét: \\[1\\] &lt;dòng 2&gt;'))
  assert.ok(file.includes('Đạt: 2 · Cần sửa: 1'))
  assert.deepEqual(await learner(), before)
  pass(
    'Faculty: revealed case, DRR angle, CT preset, MRI pair, complete escaped Markdown, student history unchanged',
  )
  if (!webgl) {
    await page.setViewportSize({ width: 390, height: 844 })
    await click('#review-show')
    await see('#review-comment')
    await click('#review-locate')
    await loc('.info-review').waitFor({ state: 'hidden' })
    await click('#review-show')
    await see('#review-comment')
    await click('#review-pending')
    for (const s of ['.app', '.tools', '.top', '.info-scroll', '.review-picker', '.review-fields']) {
      assert.ok(await loc(s).evaluate((e) => e.clientWidth + 1 >= e.scrollWidth), s + ' overflow')
    }
    await page.setViewportSize({ width: 1366, height: 768 })
    pass('Phone review panel, locate, reopen and feedback controls')
  }
  await click('#review-exit')
  await see('#explore')
  assert.equal(new URL(page.url()).hash, '')
  await page.evaluate(() => {
    location.hash = '#review/structure/invalid/1'
  })
  await page.waitForFunction(() => !location.hash)
  assert.equal(await loc('.faculty').count(), 0)
}
async function localCodecs() {
  const open = async (a, b) => {
    await click('#files')
    await loc('#pick-1').setInputFiles('tests/phantoms/' + a)
    if (b) {
      await loc('#link-series').check()
      await loc('#pick-2').setInputFiles('tests/phantoms/' + b)
      assert.ok(await loc('#confirm-local').isDisabled())
      await loc('#confirm-registration').check()
    }
    assert.ok(await loc('#confirm-local').isEnabled())
    await click('#confirm-local')
    await page.waitForFunction(
      () => document.querySelector('.import-error') || !document.querySelector('#confirm-local'),
      undefined,
      { timeout: 30000 },
    )
  }
  const storage = await page.evaluate(() => JSON.stringify(localStorage))
  await open('multi.dcm', 'mr.dcm')
  await see('.import-error')
  assert.match(await loc('.import-error').textContent(), /Không thể đồng bộ/)
  await closeDialog()
  await open('raw.dcm', 'mr.dcm')
  await see('.panes.local.compare .scan')
  assert.deepEqual(await both('units'), ['HU', 'a.u.'])
  assert.deepEqual(await both('modality'), ['CT', 'MR'])
  await click('#series-1')
  await frames()
  assert.deepEqual(await both('units'), ['a.u.', 'HU'])
  await key('r')
  assert.deepEqual(await both('modality'), ['CT', 'MR'])
  assert.equal(await loc('.viewer3').count(), 0)
  pass(
    'Local CT/MR: refused insufficient overlap, required registration consent, swapped and reset paired windows',
  )
  for (const [name, expected] of [
    ['rle.dcm', true],
    ['jls.dcm', true],
    ['j2k.dcm', true],
    ['lossless.dcm', false],
    ['baseline.dcm', false],
    ['oblique2.nii.gz', true],
  ]) {
    await open(name)
    assert.equal(await loc('.import-error').count(), 0, name)
    await see('.scan[data-resampled="' + expected + '"]')
    assert.equal(await attr('.scan', 'data-units'), name.endsWith('.dcm') ? 'HU' : 'a.u.')
    // The range input is 1-based, whereas data-drawn is a 0-based voxel index.
    if (expected) assert.equal(await attr('#slice', 'max'), '3')
    assert.equal(await loc('.viewer3').count(), 0)
  }
  await open('oblique.nii.gz', 'oblique.nii.gz')
  await see('.panes.local.compare .scan')
  await key('ArrowUp')
  assert.deepEqual(await both('drawn'), ['2', '2'])
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), storage)
  assert.equal(
    await page.evaluate(async () =>
      (await Promise.all((await caches.keys()).map(async (k) => (await caches.open(k)).keys())))
        .flat()
        .some((r) => /phantoms|\.dcm|oblique2?\.nii/.test(r.url)),
    ),
    false,
  )
  await click('.layouts>button')
  await waitAtlas()
  pass(
    'Browser worker: RLE, JPEG-LS, JPEG 2000, JPEG Lossless, baseline, NIfTI-2 and paired NIfTI-1; no persisted files',
  )
}
async function expanded() {
  await click('#xray')
  const films = []
  for (const angle of [0, 45, 90]) {
    await click('#angle-' + angle)
    await see('.film-canvas[data-angle="' + angle + '"]')
    films.push(await loc('.film-canvas').evaluate((c) => c.toDataURL().slice(-2000)))
  }
  assert.equal(new Set(films).size, 3)
  await click('#angle-0')
  await see('.film-canvas[data-angle="0"]')
  await pressAt('.film .image-area', 0.5, 0.5)
  await see('.ray-choice')
  assert.ok((await loc('.ray-choice > button').count()) > 1)
  await click('.ray-choice > button')
  await click('#check')
  await click('[data-step=drr-airway] header button')
  await see('.film-canvas[data-angle="0"][data-highlight="6"]')
  assert.equal(await loc('#hu').count(), 0)
  await click('#explore')
  await click('#pair')
  await key('r')
  pass('Whole-volume CT projections at 0/45/90 degrees, overlapping labels and DRR checklist')
  await openRegion('brain')
  assert.equal(await loc('#xray').count(), 0)
  await click('#compare')
  await see('[data-pane=match] [data-modality="MRI T2"]')
  assert.deepEqual(await both('modality'), ['MRI T1', 'MRI T2'])
  assert.deepEqual(await both('units'), ['a.u.', 'a.u.'])
  assert.deepEqual(await both('width'), ['9266', '9953'])
  await nextSlice()
  await drag('[data-pane=match] .image-area', 0.45, 0.4, 32, 22, 'right')
  const [a, b] = await both('width')
  assert.equal(a, '9266')
  assert.notEqual(b, '9953')
  await click('#series-1')
  await frames()
  assert.deepEqual(await both('width'), [b, a])
  assert.deepEqual(await both('drawn'), ['86', '86'])
  assert.deepEqual(await both('modality'), ['MRI T2', 'MRI T1'])
  await key('r')
  assert.deepEqual(await both('width'), ['9266', '9953'])
  await click('#pair')
  await click('#check')
  assert.equal(await loc('.checklist .step').count(), steps.filter((s) => s.dataset === 'brain').length)
  await click('.step:nth-of-type(2) header button')
  await see('[data-modality="MRI T2"]')
  await click('#explore')
  pass('MRI T1/T2 matched grid, units, W/L swap and reset, scroll and signal checklist')
  await openRegion('abdomen')
  await click('#check')
  assert.equal(await loc('.checklist .step').count(), steps.filter((s) => s.dataset === 'abdomen').length)
  await click('#cases')
  await see('.triplet [data-handle=slide]', 90000)
  await see('#reveal-case')
  assert.match(await loc('.case').innerText(), /s0193/)
  await click('#reveal-case')
  await see('.case .response h3')
  assert.equal((await loc('.case .response h3').textContent()).trim(), 'Nang thận trái')
  assert.equal(await attr('[data-pane=slice] .scan', 'data-highlight'), '2')
  assert.equal(await attr('[data-pane=reference] .scan', 'data-highlight'), '0')
  await click('#explore')
  await see(ready + ' [data-handle=slide]')
  await openRegion('thorax')
  pass('Abdomen/pelvis CT, renal lesion, separate control study, return to thorax')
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
  assert.equal(await loc('.checklist .step').count(), steps.filter((s) => s.dataset === 'thorax').length)
  await click('.step input')
  await click('.step:nth-of-type(6) header button')
  assert.equal(await attr('#slice', 'max'), '237')
  await click('#explore')
  await click('#library')
  assert.equal(await loc('dialog .citation').count(), refs.length)
  await loc('dialog .searchbox input').fill('41195303')
  assert.equal(await loc('dialog .citation').count(), 1)
  await closeDialog()
  await click('#credits')
  await see('.credits')
  await closeDialog()
  pass('Quiz, saved progress, checklist, ' + refs.length + ' references, PubMed search, credits')
  if (webgl) {
    await expanded()
    await localCodecs()
  }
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
    await expanded()
    await localCodecs()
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
  await faculty()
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
