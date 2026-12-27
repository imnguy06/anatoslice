// Check one real browser pick for every atlas label, without importing the
// viewer or its store. A successful match is not a clinical validation.
import assert from 'node:assert/strict'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { chromium } from 'playwright'

const args = process.argv.slice(2)
const root = args.find((s) => s.startsWith('http')) ?? 'http://127.0.0.1:4173/anatoslice/'
const json = async (file) => JSON.parse(await readFile(file, 'utf8'))
const dir = 'src/data/datasets/'
const files = (await readdir(dir)).filter((file) => file.endsWith('.json')).sort()
const studies = await Promise.all(files.map((f) => json(dir + f)))
const labels = (await json('src/data/structures.json')).concat(studies.flatMap((d) => d.items ?? []))
const sources = await json('src/data/references.json')
const viewport = { width: 1680, height: 990 }
const cornerstone = args.includes('--cornerstone')
const browser = await chromium.launch({
  args: cornerstone
    ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']
    : ['--disable-gpu', '--no-sandbox'],
})
const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
if (cornerstone) {
  // Software WebGL can block several frames in a row on a two-vCPU VM.
  // This checks correctness, not latency; use check-migration for timings.
  page.setDefaultTimeout(90000)
  await page.addInitScript(() => localStorage.setItem('anato.v1.renderer', '"gpu"'))
}
const errors = []
page.on('pageerror', (err) => errors.push(err.message))
page.on('request', (r) => {
  if (/^https?:/.test(r.url()) && (r.method() !== 'GET' || !r.url().startsWith(root))) errors.push(r.url())
})
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
})
const loc = (s) => page.locator(s).first()
const visible = (s, timeout = cornerstone ? 90000 : 15000) => loc(s).waitFor({ state: 'visible', timeout })
const read = (s) => loc(s).textContent()
const result = {
  root,
  chromium: browser.version(),
  viewport,
  startedUTC: new Date().toISOString(),
  scope:
    'Automated ' +
    (cornerstone ? 'Cornerstone3D (SwiftShader)' : 'CPU') +
    ' browser test. One anchor per dataset/ID, not all boundaries or voxels. No medical review implied.',
  assertions: [
    'Manifest point belongs to this label in the packaged uint8 NIfTI mask.',
    'Search and focus by name; complete set of IDs in the current section equals a direct voxel scan.',
    'Unlock, hover over projected voxel: ID, Vietnamese and Latin tooltip, group and RAS display.',
    'Click on the film: selected ID, information heading and visible 3D marker agree.',
    'Each label reference has its own matching title in the source panel; inline citations agree with their numbers.',
  ],
  studies: [],
  errors,
}
async function check(d, first) {
  const m = await json('public/' + d.manifest)
  const mask = gunzipSync(await readFile('public/' + m.labels.url)).subarray(352)
  const { dims, spacing } = m
  const strides = [1, dims[0], dims[0] * dims[1]]
  assert.equal(mask.length, strides[2] * dims[2])
  const axis = d.initialAxis ?? 'axial'
  const [u, v, n] = { axial: [0, 1, 2], coronal: [0, 2, 1], sagittal: [1, 2, 0] }[axis]
  const full = '.app[data-ready=yes][data-quality=full] '
  if (!first) {
    await loc('#dataset').click()
    await loc('#dataset-' + d.id).click()
  }
  await visible(
    full + '.scan[data-highlight="' + d.initialLabel + '"][data-drawn="' + d.initialPoint[n] + '"]',
    90000,
  )
  await visible(full + '[data-handle=slide]', 90000)
  await page.evaluate(() => document.fonts.ready)
  const rows = []
  const study = { id: d.id, axis, mask: m.labels.url, rows }
  result.studies.push(study)
  for (const o of m.objects) {
    const item = labels.find((s) => s.dataset === d.id && s.labelId === o.id)
    const key = d.id + ':' + o.id
    const index = o.point[n]
    const offset = index * strides[n]
    assert.equal(mask[offset + o.point[u] * strides[u] + o.point[v] * strides[v]], item.labelId, key)
    const ids = new Set()
    for (let j = 0; j < dims[v]; j++)
      for (let i = 0; i < dims[u]; i++) ids.add(mask[offset + i * strides[u] + j * strides[v]])
    ids.delete(0)
    await loc('#search').fill(item.vi)
    await loc('[data-item="' + o.id + '"] .tree-label').click()
    await visible('.scan[data-highlight="' + o.id + '"][data-drawn="' + index + '"]')
    const present = await loc('.treescroll').getAttribute('data-in-slice')
    assert.deepEqual(new Set(present.split(',').map(Number)), ids, key + ' slice membership')
    // Do not let the search result look like a successful pick on the image.
    await loc('#unlock').click()
    await visible('.scan[data-highlight="0"]')
    const b = await loc('.scan').boundingBox()
    const gap = Math.min(30, 0.065 * Math.min(b.width, b.height))
    const mag = Math.min((b.width - gap) / (spacing[u] * dims[u]), (b.height - gap) / (spacing[v] * dims[v]))
    const shift = (i) => ((dims[i] - 1) / 2 - o.point[i]) * spacing[i] * mag
    const x = b.x + b.width / 2 + shift(u)
    const y = b.y + b.height / 2 + shift(v)
    await page.mouse.move(x, y)
    await visible('.slice-tip')
    assert.equal(await loc('.scan').getAttribute('data-hover'), String(o.id), key + ' hover')
    assert.equal(await read('.slice-tip b'), item.vi, key)
    assert.equal(await read('.slice-tip span'), item.latin, key)
    const group = await read('.slice-tip small')
    assert.ok(group?.endsWith(' · #' + o.id) && group.split(' · ')[0].trim(), key)
    assert.match(await read('.slice-tip .num'), /^RAS .+ mm$/, key)
    await page.mouse.click(x, y)
    await visible('#unlock')
    await visible('.marker-label')
    assert.equal(await loc('.scan').getAttribute('data-highlight'), String(o.id), key + ' click')
    const article = await loc('.article').evaluate((el) => {
      // A numbered citation beside a heading is not part of its name.
      const heading = el.querySelector('h1').cloneNode(true)
      heading.querySelectorAll('sup').forEach((note) => note.remove())
      return {
        name: heading.textContent.trim(),
        terms: Array.from(el.querySelectorAll('.term'), (row) => row.textContent),
        titles: Array.from(el.querySelectorAll('.sources .refmeta button'), (button) => button.title),
        inline: Array.from(el.querySelectorAll('h1 sup button'), (b) => [b.textContent, b.title]),
      }
    })
    assert.equal(article.name, item.vi, key + ' info')
    assert.deepEqual(article.terms, ['EN' + item.en, 'LA' + item.latin], key + ' terminology')
    for (const id of item.referenceId)
      assert.ok(article.titles.includes(sources.find((r) => r.id === id).title), key + ' source ' + id)
    for (const [number, title] of article.inline) {
      const idx = sources.findIndex((r) => r.title === title)
      assert.ok(idx >= 0 && item.referenceId.includes(sources[idx].id), key + ' inline title')
      assert.equal(number, '[' + (idx + 1) + ']', key + ' inline number')
    }
    assert.equal(await read('.marker-label'), item.vi, key + ' 3D')
    if (cornerstone) {
      await visible('.scan[data-engine=cornerstone][data-quality=full][data-drawn="' + index + '"]')
      await visible('.stage3 canvas[data-engine=cornerstone][data-composed="' + index + '"]')
    }
    rows.push({
      labelId: o.id,
      point: o.point,
      vi: item.vi,
      latin: item.latin,
      group,
      labelsOnSlice: ids.size,
      references: item.referenceId.length,
    })
    if (rows.length % 10 === 0) console.log(d.id, rows.length, '/', m.objects.length)
  }
  await loc('#search').fill('')
  console.log('PASS', d.id, rows.length, 'anchors')
}
try {
  await page.goto(root, { waitUntil: 'domcontentloaded', timeout: 90000 })
  const primary = studies.find((d) => d.id === 'thorax') ?? studies[0]
  await check(primary, true)
  for (const d of studies) if (d !== primary) await check(d, false)
  assert.deepEqual(errors, [])
  result.passed = result.studies.reduce((n, d) => n + d.rows.length, 0)
  assert.equal(result.passed, labels.length)
  result.completedUTC = new Date().toISOString()
  if (cornerstone) {
    const baseline = await json('docs/qa/live-anchors.json')
    assert.deepEqual(result.studies, baseline.studies, 'Mismatch with the approved per-label browser record')
    await mkdir('.cache/cs3d/post', { recursive: true })
    await writeFile('.cache/cs3d/post/picks.json', JSON.stringify(result, null, 2) + '\n')
    console.log('PASS all Cornerstone anchors match docs/qa/live-anchors.json')
  } else if (args.includes('--save')) {
    const live = new URL(root).hostname.endsWith('.github.io')
    await writeFile(
      'docs/qa/' + (live ? 'live-' : '') + 'anchors.json',
      JSON.stringify(result, null, 2) + '\n',
    )
  }
  console.log('PASS all', result.passed, 'independent voxel checks and browser picks.')
} catch (err) {
  const last = result.studies.at(-1)
  console.error('Failed after', last?.id, last?.rows.length, 'successful picks.', errors)
  await page.screenshot({ path: '.cache/anchor-error.png' }).catch(() => {})
  throw err
} finally {
  await browser.close()
}
