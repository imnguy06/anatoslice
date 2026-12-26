/** Open every link in the exported worksheet. Compare the rendered canvas,
 * visible verdict panel, source list and answer key with the printed entry. */
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const args = process.argv.slice(2)
const root = args.find((s) => s.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const sheet = await readFile('docs/REVIEW.md', 'utf8')
const rows = [
  ...sheet.matchAll(
    /^### (\d+) · \[(.+?)\]\((https:\/\/[^#]+)#review\/([a-zA-Z0-9/_-]+)\)\n\n- \*\*Mốc\*\*: (.+)$/gm,
  ),
]
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
})
const { entries, reviewChoices } = await server
  .ssrLoadModule('/src/lib/faculty.ts')
  .finally(() => server.close())
assert.equal(entries.length, rows.length)
assert.equal(new Set(rows.map((r) => r[4])).size, rows.length)
const live = new URL(root).hostname.endsWith('.github.io')
const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-gpu'] })
const context = await browser.newContext({ viewport: { width: 1366, height: 768 } })
const page = await context.newPage()
const issues = []
const checked = []
let last = ''
page.on('pageerror', (err) => issues.push(err.message))
page.on('console', (m) => {
  if (m.type() === 'error') issues.push(m.text().slice(0, 180))
})
context.on('request', (req) => {
  if (/^https?:/.test(req.url()) && (!req.url().startsWith(root) || req.method() !== 'GET'))
    issues.push(req.url())
})
context.on('response', (r) => {
  if (r.status() >= 400) issues.push([r.status(), r.url()])
})
try {
  for (const [i, [, index, title, site, key, target]] of rows.entries()) {
    const e = entries[i]
    last = key
    assert.equal(+index, i + 1)
    assert.equal(e.key, key)
    assert.equal(e.title.vi, title)
    if (live) assert.equal(root, site)
    const angle = target.match(/DRR (-?\d+)°/)?.[1]
    const slice = target.match(/ · (CT|T1|T2|T1 \/ T2) · (Trán|Dọc|Ngang) · lát (\d+)\/(\d+) · /)
    assert.ok(slice || angle, key)
    const hash = '#review/' + key
    await page.goto(root + hash, { waitUntil: 'commit', timeout: 90000 })
    await page
      .locator('.faculty[data-entry="' + key + '"][data-placed="yes"]')
      .waitFor({ state: 'visible', timeout: 90000 })
    const film = angle !== undefined
    const sel = film
      ? '.film-canvas[data-angle="' + angle + '"]'
      : '[data-pane=slice] .scan[data-drawn="' + (+slice[3] - 1) + '"]'
    await page
      .locator(sel + '[data-highlight="' + e.anchor + '"]')
      .waitFor({ state: 'visible', timeout: 20000 })
    const state = await page.evaluate((sel) => {
      const el = document.querySelector(sel)
      const q = (s) => document.querySelector(s)
      const text = (s) => q(s)?.textContent.trim()
      return {
        hash: location.hash,
        entry: q('#review-entry').value,
        article: text('.faculty h1'),
        active: q('#review-pending').getAttribute('aria-pressed'),
        ready: !q('#review-comment').disabled,
        highlights: el.dataset.highlight,
        sourceCount: q('.faculty .sources')?.querySelectorAll('.citation').length,
        label: el.getAttribute('aria-label'),
        drawn: el.dataset.drawn,
        range: q('#slice')?.max,
        index: q('#slice')?.value,
        w: el.dataset.width,
        l: el.dataset.level,
        answer: text('.review-options .right-answer'),
        optionIndex: Array.from(document.querySelectorAll('.review-options li')).findIndex((li) =>
          li.classList.contains('right-answer'),
        ),
        lesion: text('.case .response h3'),
        control: q('[data-pane=reference] .scan')?.dataset.highlight,
        partner: q('[data-pane=match] .scan')?.dataset.modality,
        painted: el.width > 1 && el.height > 1,
      }
    }, sel)
    assert.equal(state.hash, hash)
    assert.equal(state.entry, key)
    assert.equal(state.active, 'true')
    assert.ok(state.ready && state.painted, key)
    assert.ok(state.sourceCount >= e.referenceId.length, key)
    assert.equal(+state.highlights, e.anchor)
    if (e.question) {
      assert.equal(state.answer, title)
      assert.equal(state.optionIndex, reviewChoices(e.question).indexOf(e.question.answer))
    } else assert.ok(state.article.startsWith(title), key)
    if (e.lesson) {
      assert.equal(state.lesion, e.lesson.label.vi)
      assert.equal(state.control, '0')
    }
    if (e.preset) {
      assert.equal(+state.w, e.preset.width)
      assert.equal(+state.l, e.preset.level)
    }
    if (e.compare) assert.equal(state.partner, 'MRI T2')
    if (film) assert.equal(+angle, e.projection)
    else {
      const modality = slice[1] === 'CT' ? 'CT' : 'MRI ' + slice[1].split(' ')[0]
      assert.equal(state.label, modality + ' ' + slice[2] + ' ' + slice[3])
      assert.equal(state.range, slice[4])
      assert.equal(state.index, slice[3])
      assert.equal(+state.drawn + 1, +state.index)
    }
    checked.push({
      key,
      label: e.anchor,
      view: film ? 'DRR ' + angle + '°' : state.label,
      sources: state.sourceCount,
    })
    if (checked.length % 25 === 0 || checked.length === rows.length)
      console.log(checked.length + '/' + rows.length, key)
  }
  assert.deepEqual(issues, [])
  const report = {
    root,
    checkedUTC: new Date().toISOString(),
    browser: browser.version(),
    count: checked.length,
    issues,
    checked,
  }
  if (args.includes('--save'))
    await writeFile(
      'docs/qa/' + (live ? 'live-review' : 'review') + '.json',
      JSON.stringify(report, null, 2) + '\n',
    )
  console.log(
    'PASS:',
    checked.length,
    'worksheet links opened with the expected atlas landmarks, views and sources.',
  )
} catch (err) {
  console.error('Failure at', last, issues)
  throw err
} finally {
  await browser.close()
}
