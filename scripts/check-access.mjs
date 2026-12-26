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
  await loc('#explore').press('Enter')
  for (const [entry, label] of [
    ['structure/abdomen/1', 'Abdomen source locators'],
    ['case/pericardial', 'Case review'],
    ['quiz/brain-9', 'Faculty answer key'],
    ['note/mri', 'MRI comparison'],
  ]) {
    await page.goto(root + '#review/' + entry, { waitUntil: 'commit', timeout: 90000 })
    await visible('.faculty[data-placed=yes][data-entry="' + entry + '"]')
    if (entry.startsWith('structure/')) await loc('.faculty .sources summary').press('Enter')
    if (entry === 'note/mri') await visible('[data-pane=match] .scan[data-modality="MRI T2"]')
    await inspect(label, '#review-comment')
  }
  await loc('#review-comment').focus()
  await page.keyboard.type('R L D 123')
  assert.equal(await loc('#review-comment').inputValue(), 'R L D 123')
  assert.equal(await loc('#debug').count(), 0)
  await key('Tab')
  await visible('#review-export:focus-visible')
  keyboard.push('Editing feedback suppresses viewer shortcuts, Tab reaches export')
  await loc('.lang').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await loc('#review-show').click()
  await inspect('English review on phone', '#review-comment')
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
