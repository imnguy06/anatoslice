/** Examine the shipped HTML in a clean, temporary profile. axe is injected
 * by the test harness, not loaded, cached or distributed by the application.
 * This does not evaluate anatomy, canvas legibility or real assistive devices. */
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

const argv = process.argv.slice(2)
const root = argv.find((s) => s.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const live = new URL(root).hostname.endsWith('.github.io')
const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-gpu'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const states = []
const keyboard = []
const issues = []
const loc = (s) => page.locator(s)
const visible = (s) => loc(s).first().waitFor({ state: 'visible', timeout: 90000 })
const key = (s) => page.keyboard.press(s)
page.on('pageerror', (err) => issues.push(err.message))
page.on('response', (r) => {
  if (r.status() >= 400) issues.push([r.status(), r.url()])
})
async function inspect(label, selector) {
  await visible(selector)
  await page.evaluate(() => document.fonts.ready)
  const result = await page.evaluate(async (values) => {
    const a = await window.axe.run(document, {
      runOnly: { type: 'tag', values },
      resultTypes: ['violations', 'incomplete'],
    })
    return {
      passedRules: a.passes.length,
      reviewManually: a.incomplete.map((rule) => ({ id: rule.id, nodes: rule.nodes.length })),
      violations: a.violations.map((r) => ({
        rule: r.id,
        count: r.nodes.length,
        examples: r.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
      })),
    }
  }, tags)
  states.push({ label, viewport: page.viewportSize(), ...result })
  console.log(label, result.passedRules, 'rules passed;', result.violations.length, 'violations')
  for (const rule of result.violations) console.error(JSON.stringify(rule))
}
try {
  await page.addInitScript({ path: resolve('node_modules/axe-core/axe.min.js') })
  await page.goto(root, { waitUntil: 'domcontentloaded', timeout: 90000 })
  const engine = await page.evaluate(() => window.axe.version)
  await inspect('Thorax', '.app[data-quality=full][data-ready=yes] .scan[data-drawn="114"]')
  await key('Control+k')
  await visible('#search:focus-visible')
  await key('a')
  assert.equal(await loc('#search').inputValue(), 'a')
  await loc('#search').fill('')
  await key('Tab')
  assert.ok(await loc('button:focus-visible').count())
  keyboard.push('Ctrl+K, filter by typing, Tab to visible focus')
  await loc('[data-handle=slide]').focus()
  await key('ArrowUp')
  await visible('.scan[data-drawn="115"]')
  await key('ArrowDown')
  await visible('.scan[data-drawn="114"]')
  keyboard.push('3D grip receives arrow keys, synchronized CT slice advances and returns')
  await loc('#dataset').press('Enter')
  await visible('#dataset-brain')
  await key('Escape')
  await visible('#dataset:focus-visible')
  keyboard.push('Enter opens the dataset chooser, Escape restores trigger focus')
  for (const id of ['guide', 'settings', 'files', 'library', 'credits']) {
    await loc('#' + id).press('Enter')
    if (id === 'files') await loc('#link-series').check()
    await inspect(id, 'dialog[open]')
    await key('Escape')
    await loc('dialog').waitFor({ state: 'detached' })
    assert.equal(await page.evaluate(() => document.activeElement.id), id)
  }
  keyboard.push('Open and dismiss five dialogs with focus return')
  await loc('#leaders').press('Enter')
  await inspect('Slice-only structure list', '.slice-heading')
  await loc('#layers-menu').press('Enter')
  await loc('#layer-fill').press('Enter')
  await loc('#label-opacity').press('ArrowLeft')
  await loc('#category-bone').press('Space')
  assert.equal(await loc('#category-bone').isChecked(), false)
  await inspect('Overlay and filters', '.layer-menu')
  await key('Escape')
  await visible('#layers-menu:focus-visible')
  await loc('#standard').press('Enter')
  await inspect('Section presets and surface anchors', '.standard-cuts')
  await loc('[data-plane=four-chamber]').press('Enter')
  await visible('[data-section=four-chamber]')
  await loc('#show-map').press('Enter')
  await inspect('Active slice diagram and reading prompts', '.diagram svg')
  await loc('.map-index summary').press('Enter')
  await loc('.map-index button').first().press('Enter')
  await visible('.article h1')
  keyboard.push(
    'Callouts, opacity, group filter, standard oblique and SVG legend with Enter, arrows, Space and Escape',
  )
  await key('r')
  await loc('#show-measure').press('Enter')
  await loc('#practice-mpa').press('Enter')
  await inspect('Vessel measurement instructions', '#line-mm')
  await loc('#practice-ctr').press('Enter')
  await page.waitForFunction(() => document.querySelector('.pa-image img')?.naturalWidth > 0)
  await loc('.pa-image').focus()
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
  assert.equal(Number(await loc('#ctr').getAttribute('data-value')), 0.5)
  await inspect('PA film and four measurement endpoints', '#ctr[data-value]')
  await key('Escape')
  await visible('#practice-ctr:focus-visible')
  keyboard.push('PA: two horizontal calipers with Enter and Shift+arrows, Escape returns to trigger')
  await key('r')
  await visible('.scan[data-drawn="114"]')
  for (const [id, selector] of [
    ['mpr', '.scan[data-drawn="115"]'],
    ['xray', '.film-canvas[data-angle="0"]'],
    ['check', '.checklist .step'],
    ['quiz', '.answers button'],
  ]) {
    await loc('#' + id).press('Enter')
    await inspect(id, selector)
  }
  await loc('.answers button').first().press('Enter')
  await inspect('Quiz feedback', '#quiz-next')
  await loc('#ask-locate').press('Enter')
  await inspect('Point-at-structure question', '[data-practice=locate] .ask-target')
  await loc('#self').press('Enter')
  await inspect('Unaided anatomy self-read', '#guess')
  await loc('.image-area[role=application]').focus()
  await key('ArrowLeft')
  await key('Enter')
  await visible('.read-pin')
  await loc('#grade-point').press('Enter')
  await inspect('Anatomy reveal', '#another-point')
  await loc('#exam').press('Enter')
  await inspect('Exam setup', '#begin-exam')
  await loc('#begin-exam').press('Enter')
  await inspect('Timed exam', '[role=timer]')
  for (let n = 0; n < 10; n++) await loc('#skip-item').press('Enter')
  await inspect('Score and missed-item queue', '#retry-wrong')
  assert.equal(await loc('[data-result]').count(), 10)
  keyboard.push(
    'Atlas: keyboard pin and reveal, start an exam, skip ten questions and inspect the review queue',
  )
  await loc('#explore').press('Enter')
  const study = '.path-app[data-ready=yes][data-quality=full] '
  await loc('#pathology').press('Enter')
  await inspect('Pathology CT', study + '.scan[data-drawn="49"]')
  await loc('#path-compare').press('Enter')
  await inspect('Two subjects', '[data-pane=reference] .scan')
  await loc('#case-checklist').press('Enter')
  await inspect('Pathology checklist', '.path-checks input')
  await loc('[data-case=stroke]').press('Enter')
  await inspect('Pathology MRI', study + '.scan[data-modality="MRI DWI"]')
  await loc('#read-this').press('Enter')
  await inspect('Blind MRI', '.read-question')
  await loc('.image-area[role=application]').focus()
  await key('ArrowRight')
  await key('Enter')
  await visible('.read-pin')
  await loc('.diagnosis-choice input').first().press('Space')
  await loc('#read-submit').press('Enter')
  await inspect('MRI score and explanation', study + '.read-result')
  keyboard.push('Blind MRI: mark with arrows and Enter, choose diagnosis with Space, reveal with Enter')
  await loc('#path-learn').press('Enter')
  await visible(study + '[data-case=neck]')
  await loc('[data-case=neck]').press('Enter')
  await inspect('Illustrative film and 3D', study + '.film-hint')
  await loc('#read-this').press('Enter')
  await loc('.still-area').focus()
  await key('ArrowLeft')
  await inspect('Blind radiograph', '.read-pin')
  keyboard.push('Blind radiograph: arrow places a mark without pointer input')
  await loc('.lang').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await inspect('Self-read on phone', '.compare-note .primary')
  await loc('.compare-note .primary').click()
  await inspect('Mobile diagnosis drawer', '.read-question')
  await loc('.path-info .rail-h .ml-auto').click()
  await loc('#guide').click()
  await inspect('English guide on phone', '.guide-actions')
  assert.equal(await loc('html').getAttribute('lang'), 'en')
  const report = {
    root,
    checkedUTC: new Date().toISOString(),
    browser: browser.version(),
    axe: engine,
    tags,
    scope: 'Automated DOM checks. Incomplete rules and rendered canvas content require human inspection.',
    keyboard,
    states,
    issues,
  }
  assert.deepEqual(issues, [])
  assert.ok(!states.some((s) => s.violations.length), 'axe found violations')
  if (argv.includes('--save')) {
    const name = live ? 'live-access' : 'access'
    await writeFile('docs/qa/' + name + '.json', JSON.stringify(report, null, 2) + '\n')
  }
  console.log('PASS:', states.length, 'states,', keyboard.length, 'keyboard checks')
} finally {
  await browser.close()
}
