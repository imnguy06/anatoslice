/** Touch input on the shipped viewer, not a physical tablet or a GPU benchmark. */
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'

const args = process.argv.slice(2)
const root = args.find((s) => s.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const apple = args.includes('--webkit')
const engine = apple ? 'webkit' : 'chromium'
const browser = apple
  ? await webkit.launch({ executablePath: process.env.WEBKIT_TEST_EXECUTABLE })
  : await chromium.launch({ args: ['--disable-gpu'] })
const landscape = { width: 1080, height: 810 }
const portrait = { width: 810, height: 1080 }
const context = await browser.newContext({
  ...(apple ? devices['iPad (gen 7) landscape'] : {}),
  viewport: landscape,
  deviceScaleFactor: 2,
  hasTouch: true,
  isMobile: true,
  reducedMotion: 'reduce',
})
const page = await context.newPage()
page.setDefaultTimeout(45000)
const issues = []
const checks = []
const pass = (name) => {
  checks.push(name)
  console.log('PASS:', name)
}
const el = (s) => page.locator(s).first()
const see = (s) => el(s).waitFor({ state: 'visible', timeout: 90000 })
const tap = async (s) => {
  const before = await page.evaluate(() => window.tabletQA.clicks)
  await el(s).tap()
  await page
    .waitForFunction((n) => window.tabletQA.clicks > n, before, { timeout: 5000 })
    .catch(() => assert.fail('No click from tap: ' + s))
}
const bounds = async (selectors) => {
  for (const s of selectors) {
    const rect = await el(s).boundingBox()
    assert.ok(rect && rect.width > 0 && rect.height > 0, s + ' missing')
    assert.ok(rect.x >= -1 && rect.x + rect.width <= page.viewportSize().width + 1, s + ' extends off screen')
  }
}
const full = '.app[data-ready=yes][data-quality=full] '
const grip = '[data-handle=slide]'
const top = () => el(grip).evaluate((e) => e.style.top)
page.on('pageerror', (e) => issues.push(e.message))
context.on('response', (res) => {
  if (res.status() >= 400) issues.push([res.status(), res.url()])
})
context.on('request', (req) => {
  if (/^https?:/.test(req.url()) && (req.method() !== 'GET' || !req.url().startsWith(root)))
    issues.push([req.method(), req.url()])
})
try {
  await page.addInitScript(() => {
    window.tabletQA = { touchstarts: 0, touchends: 0, touchPointers: 0, clicks: 0 }
    addEventListener('touchstart', () => window.tabletQA.touchstarts++, { passive: true, capture: true })
    addEventListener('touchend', () => window.tabletQA.touchends++, { passive: true, capture: true })
    addEventListener('click', () => window.tabletQA.clicks++, true)
    addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType === 'touch') window.tabletQA.touchPointers++
      },
      true,
    )
  })
  await page.goto(root, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await see(full + '.scan[data-drawn="114"]')
  await see(full + grip)
  const renderer = (await page.locator('.cpu-model').count()) ? 'CPU' : 'WebGL'
  await bounds(['.app', '.top', '.tools', '.scan', grip])
  const initial = await top()
  // Record the idle dimensions before either gesture switches the CPU path
  // to its smaller, interactive depth buffer. WebGL uses no CPU canvas.
  const width = renderer === 'CPU' ? await el('.cpu-model').evaluate((e) => e.width) : null
  await tap('#slice + button')
  await see('.scan[data-drawn="115"]')
  await page.waitForFunction((t) => document.querySelector('[data-handle=slide]').style.top !== t, initial)
  assert.equal(await el('#slice').inputValue(), '116')
  pass('Landscape: touch Next, CT and grip change together')
  if (!apple) {
    // Chromium supports a stream of touch coordinates. WebKit tap is
    // exercised above, without claiming support for the same driver API.
    const driver = await context.newCDPSession(page)
    const box = await el(grip).boundingBox()
    const x = Math.round(box.x + box.width / 2)
    const y = Math.round(box.y + box.height / 2)
    const move = (type, dy) =>
      driver.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y: y + dy, id: 0 }],
      })
    await move('touchStart', 0)
    for (const dy of [-7, -16, -25, -34]) await move('touchMove', dy)
    // Hold the target slice until it has been drawn at rest, then release.
    // A fast flick followed by an immediate tap can be filtered by Chromium.
    await page.waitForFunction((width) => {
      const s = document.querySelector('.scan')
      const i = Number(s.dataset.drawn)
      const model = document.querySelector('.cpu-model')
      return (
        i !== 115 &&
        i + 1 === Number(document.querySelector('#slice').value) &&
        (width === null || (s.dataset.drawn === model.dataset.composed && model.width === width))
      )
    }, width)
    await move('touchEnd', 0)
    await page.waitForFunction(() => window.tabletQA.touchstarts === window.tabletQA.touchends)
    pass('Touch drag on 3D grip changes CT and slice counter')
  }
  await tap('#mpr')
  await see('.mpr .scan')
  assert.equal(await page.locator('.mpr .scan').count(), 3)
  await tap('#pair')
  await tap('#xray')
  await see('.film-canvas[data-angle="0"]')
  await tap('#angle-90')
  await see('.film-canvas[data-angle="90"]')
  pass('Tap MPR, return to paired view, switch to lateral DRR')
  await tap('#pair')
  await tap('#dataset')
  await tap('#dataset-brain')
  await see(full + '.scan[data-modality="MRI T1"][data-drawn="85"]')
  await tap('#compare')
  await see('[data-pane=match] .scan[data-modality="MRI T2"][data-drawn="85"]')
  await tap('#slice + button')
  await see('[data-pane=slice] .scan[data-modality="MRI T1"][data-drawn="86"]')
  await see('[data-pane=match] .scan[data-modality="MRI T2"][data-drawn="86"]')
  await tap('#series-1')
  await see('[data-pane=slice] .scan[data-modality="MRI T2"][data-drawn="86"]')
  await see('[data-pane=match] .scan[data-modality="MRI T1"][data-drawn="86"]')
  pass('Matched MRI T1/T2 advance and swap while retaining slice')
  await page.setViewportSize(portrait)
  // Wait for the media-query listener to switch to the portrait drawer
  // before simulating opening a review link in the new viewport.
  await see('#open-right')
  await page.goto(root + '#review/structure/brain/9', { waitUntil: 'commit' })
  await see('.faculty[data-placed=yes]')
  await see('.scan[data-highlight="9"][data-drawn="61"]')
  await bounds(['.app', '.tools', '.faculty', '#review-entry', '#review-comment'])
  await tap('#review-locate')
  await el('.info-review').waitFor({ state: 'hidden' })
  await see(grip)
  await tap('#review-show')
  await see('#review-comment')
  await page.setViewportSize(landscape)
  await el('.veil-right').waitFor({ state: 'hidden' })
  await see('#review-comment')
  await page.setViewportSize(portrait)
  await see('.veil-right')
  await see('#review-comment')
  assert.equal(await el('#review-entry').inputValue(), 'structure/brain/9')
  for (const s of ['#review-group', '#review-entry']) {
    assert.ok(
      await el(s).evaluate((e) => {
        const style = getComputedStyle(e)
        const inner = e.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
        return inner >= 1.5 * parseFloat(style.fontSize)
      }),
      'Selected line has insufficient height: ' + s,
    )
  }
  pass('Open review and selected entry survive rotation without clipping the select line box')
  if (args.includes('--save') && apple && new URL(root).hostname.endsWith('.github.io'))
    await page.screenshot({ path: 'docs/milestones/k-live-tablet.png', scale: 'css' })
  await tap('#review-exit')
  await see('#explore')
  pass('Portrait: open hippocampus via deep link, locate, reopen feedback and exit')
  if (!apple) {
    const driver = await context.newCDPSession(page)
    const bounds = await el('.stage3').boundingBox()
    const poly = '.projected polygon'
    const send = (type, xs) =>
      driver.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: xs.map((left, id) => ({
          id,
          x: Math.round(bounds.x + bounds.width * left),
          y: Math.round(bounds.y + bounds.height * 0.11),
        })),
      })
    const view = await el(poly).getAttribute('points')
    const slice = await el('#slice').inputValue()
    await send('touchStart', [0.26])
    for (const x of [0.29, 0.32, 0.35, 0.38]) await send('touchMove', [x])
    await send('touchEnd', [])
    await page.waitForFunction(
      ([sel, old]) => document.querySelector(sel).getAttribute('points') !== old,
      [poly, view],
    )
    const outline = await el(poly).evaluate((e) => e.getTotalLength())
    await send('touchStart', [0.32, 0.68])
    for (const x of [0.3, 0.28, 0.26, 0.24]) await send('touchMove', [x, 1 - x])
    await send('touchEnd', [])
    await page.waitForFunction(
      ([sel, n]) => document.querySelector(sel).getTotalLength() > n * 1.1,
      [poly, outline],
    )
    assert.equal(await el('#slice').inputValue(), slice)
    pass('One finger rotates the camera, two fingers zoom, MRI slice stays fixed')
  }
  const events = await page.evaluate(() => window.tabletQA)
  assert.ok(events.touchstarts > 0 || events.touchPointers > 0, 'No touch input observed')
  assert.deepEqual(issues, [])
  const report = {
    root,
    checkedUTC: new Date().toISOString(),
    engine,
    version: browser.version(),
    renderer,
    scope:
      'Playwright, Linux. Emulated viewports with touch input; not iPad hardware or an iOS performance result.',
    landscape,
    portrait,
    deviceScaleFactor: 2,
    events,
    checks,
    issues,
  }
  console.log(engine, browser.version(), renderer, events)
  if (args.includes('--save')) {
    const prefix = new URL(root).hostname.endsWith('.github.io') ? 'live-' : ''
    await writeFile(
      'docs/qa/' + prefix + 'tablet-' + engine + '.json',
      JSON.stringify(report, null, 2) + '\n',
    )
  }
} catch (err) {
  console.error(issues, await page.evaluate(() => window.tabletQA).catch(() => null))
  await page.screenshot({ path: '.cache/tablet-' + engine + '.png' }).catch(() => {})
  throw err
} finally {
  await browser.close()
}
