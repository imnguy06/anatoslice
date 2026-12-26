import { chromium } from 'playwright'
import fs from 'node:fs/promises'
const [stage = 'g', root = 'http://127.0.0.1:5173/anatoslice/', w = '1440', h = '900'] = process.argv.slice(2)
const review = {
  k: 'structure/brain/9',
  'k-quiz': 'quiz/brain-9',
  'k-case': 'case/pericardial',
  'k-mobile': 'note/mri',
}
const browser = await chromium.launch({
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
page.on('pageerror', (err) => console.error(err.message))
page.on('console', (msg) => {
  if (['warning', 'error'].includes(msg.type())) console.log(msg.type(), msg.text().slice(0, 220))
})
page.on('response', (response) => {
  if (response.status() >= 400) console.error('HTTP', response.status(), response.url())
})
await fs.mkdir('docs/milestones', { recursive: true })
try {
  const path = stage === 'a' ? 'docs/qa/' : review[stage] ? '#review/' + review[stage] : ''
  await page.goto(root + path, { waitUntil: 'domcontentloaded', timeout: 90000 })
  if (stage === 'a') await page.waitForSelector('#dist strong')
  else if (review[stage]) {
    await page.waitForSelector('.faculty[data-entry="' + review[stage] + '"][data-placed=yes]', {
      timeout: 90000,
    })
    if (stage === 'k-case') await page.waitForSelector('.triplet .case,.case .response h3')
    if (stage === 'k-mobile') await page.waitForSelector('[data-pane=match] .scan[data-drawn="94"]')
    else await page.waitForSelector('.scan[data-highlight="' + (stage === 'k-case' ? 2 : 9) + '"]')
    if (stage === 'k-quiz') await page.locator('#review-export').scrollIntoViewIfNeeded()
  } else {
    await page.waitForSelector('[data-ready="yes"][data-quality="full"] [data-handle=slide]', {
      timeout: 90000,
    })
    if (
      ['i', 'i-mpr', 'i-compare', 'i-tablet', 'j'].includes(stage) ||
      ['i-renal', 'i-abdomen'].includes(stage)
    ) {
      const region = stage.startsWith('i-r') || stage === 'i-abdomen' ? 'abdomen' : 'brain'
      await page.locator('#dataset').click()
      await page.locator('#dataset-' + region).click()
      await page.waitForSelector(
        '[data-ready="yes"][data-quality="full"] .scan[data-drawn="' + (region === 'brain' ? 85 : 178) + '"]',
        { timeout: 90000 },
      )
      await page.waitForSelector('[data-handle=slide]')
      if (stage === 'i-mpr') await page.locator('#mpr').click()
      if (['i-compare', 'i-tablet'].includes(stage)) {
        await page.locator('#compare').click()
        await page.waitForSelector('[data-pane=match] [data-modality="MRI T2"][data-drawn="85"]')
      }
      if (stage === 'i-renal') {
        await page.locator('#cases').click()
        await page.locator('#reveal-case').click({ timeout: 90000 })
        await page.waitForSelector('.triplet [data-handle=slide]')
        await page.waitForSelector('.case .response h3')
      }
      if (stage === 'j') {
        await page.locator('#files').click()
        await page.locator('#pick-1').setInputFiles('tests/phantoms/raw.dcm')
        await page.locator('#link-series').check()
        await page.locator('#pick-2').setInputFiles('tests/phantoms/mr.dcm')
      }
    }
    if (stage.startsWith('i-drr')) {
      const angle = stage.split('-')[2] || 0
      await page.locator('#xray').click()
      await page.locator('#angle-' + angle).click()
      await page.waitForSelector('.film-canvas[data-angle="' + angle + '"]')
    }
    if (stage === 'c') await page.locator('#mpr').click()
    if (stage === 'd') {
      await page.locator('#measure').click()
      const r = await page.locator('.image-area').boundingBox()
      await page.mouse.move(r.x + r.width * 0.19, r.y + r.height * 0.46)
      await page.mouse.down()
      await page.mouse.move(r.x + r.width * 0.37, r.y + r.height * 0.49)
      await page.mouse.up()
      await page.waitForSelector('[data-marks="1"]')
      await page.mouse.move(20, 20)
    }
    if (stage === 'e') await page.locator('#quiz').click()
    if (stage === 'cases') {
      await page.locator('#cases').click()
      await page.locator('#reveal-case').click()
      await page.waitForSelector('.triplet [data-handle=slide]')
    }
    if (stage === 'refs') await page.locator('#library').click()
    if (stage === 'f') {
      await page.locator('#compare').click()
      await page.waitForSelector('[data-pane=match] [data-drawn="114"]')
    }
    if (stage === 'g' || stage === 'k-live')
      await page.waitForSelector('[data-offline=atlas], [data-offline=all]', { timeout: 90000 })
  }
  await page.mouse.move(1, 1)
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      ),
  )
  await page.screenshot({ path: 'docs/milestones/' + stage + '.png', animations: 'disabled' })
  console.log(
    await page.title(),
    stage,
    await page.evaluate(() => [document.body.scrollWidth, document.body.scrollHeight]),
  )
} catch (e) {
  console.log((await page.locator('body').innerText()).slice(0, 800))
  throw e
} finally {
  await browser.close()
}
