import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { setTimeout as delay } from 'node:timers/promises'
import { validateCases } from './prepare-cases/validate.mjs'

const dir = 'src/data/'
const json = (name) => JSON.parse(readFileSync(dir + name + '.json', 'utf8'))
const entries = [
  'structures',
  'cases',
  'quiz',
  'checklist',
  'presets',
  'imaging',
  'measurements',
  'pathology',
  'attribution',
  'pathology-checklists',
]
const records = json('references')
const datasets = readdirSync(dir + 'datasets')
  .filter((x) => x.endsWith('.json'))
  .map((x) => json('datasets/' + x.slice(0, -5)))
const checking = process.argv.includes('--online')
const incremental = process.argv.includes('--new')
const seen = new Set(),
  used = new Set(),
  failures = []
const verify = (ok, msg) => {
  if (!ok) failures.push(msg)
}
const norm = (s) =>
  String(s)
    .replace(/&amp;/gi, '&')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex')
const readUrl = (url) => {
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = execFileSync(
      'curl',
      ['--silent', '--show-error', '--max-time', '35', '--location', '-w', '\n%{http_code}', url],
      { maxBuffer: 8 * 1024 * 1024, encoding: 'utf8' },
    )
    const at = response.lastIndexOf('\n'),
      status = Number(response.slice(at + 1))
    if (status === 404) return { status }
    if (status === 200) return { status, json: JSON.parse(response.slice(0, at)) }
    if (attempt >= 3 || !(status === 429 || status >= 500)) throw Error(url + ' HTTP ' + status)
    // A new curl process prevents concatenating error bodies with JSON.
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1600 * 2 ** attempt)
  }
}
const receiptFile = dir + 'verification.json'
const receipts = existsSync(receiptFile) ? json('verification') : {}
const checkItem = (item, where) => {
  verify(!JSON.stringify(item).includes('[CẦN NGUỒN]'), where + ' unresolved source')
  const ids = item.referenceId
  verify(Array.isArray(ids) && ids.length > 0, where + ' missing referenceId')
  if (Array.isArray(ids)) {
    verify(new Set(ids).size === ids.length, where + ' contains duplicate referenceId')
    for (const id of ids) {
      verify(
        records.some((r) => r.id === id),
        where + ' unknown reference ' + id,
      )
      used.add(id)
    }
  }
  if (item.steps) for (const step of item.steps) checkItem(step, where + ' step ' + step.id)
}
const allStructures = json('structures').concat(datasets.flatMap((d) => d.items ?? []))
const lookup = (id, ds) => allStructures.find((s) => s.id === id && s.dataset === ds)
const structuralIds = new Set()
const bilingual = (x) => x?.vi?.trim() && x?.en?.trim()
const manifestOf = (d) => JSON.parse(readFileSync('public/' + d.manifest, 'utf8'))
const hasType = (id, type) => records.some((r) => r.id === id && r.type === type)
const inside = (p, dims) =>
  Array.isArray(p) && p.length === 3 && p.every((x, i) => Number.isInteger(x) && x >= 0 && x < dims[i])
const validManifest = (d, m) => {
  verify(m.id === d.id && m.convention === 'RAS', d.id + ' invalid manifest')
  verify(
    m.dims?.length === 3 &&
      m.dims.every((n) => Number.isInteger(n) && n > 0) &&
      m.spacing?.length === 3 &&
      m.spacing.every((n) => Number.isFinite(n) && n > 0),
    d.id + ' invalid grid',
  )
  verify(inside(d.initialPoint, m.dims), d.id + ' invalid initialPoint')
  verify(new Set(m.objects.map((o) => o.id)).size === m.objects.length, d.id + ' duplicate object')
  for (const o of m.objects)
    verify(
      Number.isInteger(o.id) && o.id > 0 && o.id <= 255 && inside(o.point, m.dims),
      d.id + ' invalid object ' + o.id,
    )
  const assets = { labels: m.labels, model: m.model }
  if (m.sequences) {
    verify(
      d.modality === 'MRI' &&
        !m.ct &&
        !m.preview &&
        [1, 2].includes(Object.keys(m.sequences).length) &&
        m.sequences[d.defaultPreset],
      d.id + ' invalid MRI series',
    )
    for (const [key, data] of Object.entries(m.sequences)) {
      verify(
        data.width > 0 && Number.isFinite(data.level) && data.signalScale > 0,
        d.id + ' invalid signal display',
      )
      assets[key] = data.image
      assets[key + '-preview'] = data.preview
    }
    verify(
      new Set(Object.values(m.sequences).map((s) => s.image?.sha256)).size ===
        Object.keys(m.sequences).length,
      d.id + ' duplicated MRI data',
    )
  } else {
    verify(d.modality !== 'MRI', d.id + ' no MRI images')
    Object.assign(assets, { preview: m.preview, ct: m.ct })
  }
  for (const [key, f] of Object.entries(assets)) {
    verify(
      f?.url && existsSync('public/' + f.url) && f.bytes > 0 && /^[0-9a-f]{64}$/.test(f.sha256),
      d.id + ' missing asset ' + key,
    )
  }
}
const validPreset = (d, key) =>
  d && (d.modality === 'MRI' ? !!manifestOf(d).sequences?.[key] : json('presets').some((p) => p.id === key))
verify(
  datasets.length > 0 && new Set(datasets.map((d) => d.id)).size === datasets.length,
  'missing or duplicate dataset',
)
for (const d of datasets) {
  checkItem(d, 'dataset ' + d.id)
  const manifest = manifestOf(d)
  validManifest(d, manifest)
  const mask = gunzipSync(readFileSync('public/' + manifest.labels.url), {
    maxOutputLength: 160 * 1024 * 1024,
  }).subarray(352)
  const [nx, ny] = manifest.dims
  const labelAt = (p) => (inside(p, manifest.dims) ? mask[p[0] + nx * (p[1] + ny * p[2])] : -1)
  verify(labelAt(d.initialPoint) === d.initialLabel, d.id + ' invalid initial label anchor')
  if (d.visualSamples)
    verify(
      new Set(d.visualSamples).size === d.visualSamples.length &&
        d.visualSamples.every((id) => manifest.objects.some((o) => o.id === id && labelAt(o.point) === id)),
      d.id + ' invalid visual sample anchors',
    )
  if (d.radiograph)
    verify(
      json('attribution').some((x) => x.id === d.radiograph && x.image),
      d.id + ' unknown radiograph',
    )
  for (const list of [d.planes ?? [], d.landmarks ?? []]) {
    verify(new Set(list.map((x) => x.id)).size === list.length, d.id + ' repeated target')
    for (const x of list) {
      const where = d.id + ' ' + x.id
      checkItem(x, where)
      verify(
        bilingual(x) &&
          labelAt(x.point) === x.anchor &&
          (x.anchor ? lookup(x.anchor, d.id) : x.between?.length === 2),
        where + ' invalid anchor',
      )
      if (d.planes === list)
        verify(
          validPreset(d, x.preset) &&
            ['axial', 'coronal', 'sagittal'].includes(x.axis) &&
            x.tilt?.length === 2 &&
            x.tilt.every((a) => Number.isFinite(a) && Math.abs(a) <= 80),
          where + ' plane',
        )
      for (const [id, p] of x.between ?? [])
        verify(labelAt(p) === id && lookup(id, d.id), where + ' wrong interspace')
    }
  }
  verify(hasType(d.referenceId?.[0], 'dataset'), d.id + ' needs a dataset reference for credits')
  verify(
    bilingual(d.name) &&
      (d.modality === 'MRI'
        ? !!manifest.sequences?.[d.defaultPreset]
        : json('presets').some((p) => p.id === d.defaultPreset)),
    d.id + ' invalid name or preset',
  )
  const groups = d.groups?.map((x) => x.id) ?? ['resp', 'cardiac', 'bone', 'digest', 'nerve']
  if (d.groups)
    verify(
      new Set(groups).size === groups.length &&
        d.groups.every((g) => bilingual(g) && g.opacity >= 0 && g.opacity <= 1),
      d.id + ' invalid groups',
    )
  verify(
    manifest.objects.length === allStructures.filter((x) => x.dataset === d.id).length,
    d.id + ' manifest label count',
  )
  verify(
    manifest.objects.some((s) => s.id === d.initialLabel),
    d.id + ' initial label',
  )
  for (const x of d.items ?? []) {
    checkItem(x, d.id + ' ' + x.id)
    verify(x.dataset === d.id, d.id + ' invalid embedded item dataset')
  }
  for (const m of manifest.objects) {
    const s = lookup(m.id, d.id),
      where = d.id + ':' + m.id
    verify(
      s && bilingual(s) && s.latin && bilingual(s.description) && bilingual(s.clinical),
      where + ' missing terms or explanation',
    )
    verify(
      s && groups.includes(s.group) && /^#[0-9a-f]{6}$/i.test(s.color),
      where + ' invalid group or color',
    )
    verify(s?.referenceId?.length > 0, where + ' no source for label')
    const source = records.find((r) => r.id === s?.origin?.sourceId)
    verify(
      s?.labelId === m.id &&
        s.hierarchy?.system === s.group &&
        bilingual(s.hierarchy?.organ) &&
        s.hierarchy?.organ.id &&
        s.hierarchy?.part?.vi === s.vi &&
        s.hierarchy?.part?.en === s.en &&
        ['bone', 'vessel', 'solid', 'neural', 'msk', 'other'].includes(s.category) &&
        ['manual', 'automatic', 'unchecked'].includes(s.verification) &&
        s.modalities?.length &&
        s.modalities.every(
          (x) =>
            x === d.modality ||
            (d.modality === 'MRI' && x.startsWith('MRI ') && manifest.sequences[x.slice(4)]),
        ) &&
        s.origin.tool?.trim() &&
        ['seeded', 'curated', 'dataset', 'manual'].includes(s.origin.method) &&
        (!s.origin.coverage || ['partial', 'grouped'].includes(s.origin.coverage)) &&
        source?.type === 'dataset' &&
        s.origin.license === source.license &&
        s.referenceId.includes(source.id) &&
        JSON.stringify(s.origin.mask) === JSON.stringify(m.sources) &&
        JSON.stringify(s.referenceIds) === JSON.stringify(s.referenceId),
      where + ' incomplete or mismatched label provenance',
    )
    verify(!structuralIds.has(where), 'duplicate label ' + where)
    structuralIds.add(where)
  }
}
let count = datasets.reduce((n, d) => n + (d.items?.length ?? 0), 0)
for (const file of entries) {
  const list = json(file),
    ids = new Set()
  verify(Array.isArray(list) && list.length > 0, file + ' cannot be empty')
  count += list.length
  for (const x of list) {
    const key = (x.dataset || '') + ':' + x.id
    verify(x.id != null && !ids.has(key), file + ' invalid or duplicate ' + key)
    ids.add(key)
    checkItem(x, file + ' ' + key)
    if (x.dataset)
      verify(
        datasets.some((d) => d.id === x.dataset),
        key + ' orphan dataset',
      )
    if (file === 'quiz') {
      const answer = lookup(x.answer, x.dataset)
      verify(
        answer &&
          x.choices?.includes(x.answer) &&
          x.choices.every((n) => lookup(n, x.dataset)) &&
          new Set(x.choices).size === 4,
        key + ' invalid answers',
      )
      verify(
        answer?.referenceId?.every((id) => x.referenceId?.includes(id)),
        key + ' missing answer references',
      )
    }
    if (file === 'imaging') verify(bilingual(x) && bilingual(x.title), key + ' incomplete imaging note')
    if (file === 'measurements') {
      const d = datasets.find((r) => r.id === x.dataset)
      verify(
        d &&
          bilingual(x) &&
          bilingual(x.title) &&
          x.referenceId?.some((id) => hasType(id, 'article')) &&
          (x.plane
            ? d.planes?.some((t) => t.id === x.plane) &&
              x.labels?.length &&
              x.labels.every((n) => lookup(n, d.id))
            : d.radiograph),
        key + ' invalid measurement reference or plane',
      )
    }
    if (file === 'presets')
      verify(bilingual(x) && x.width > 0 && Number.isFinite(x.level), key + ' invalid window')
    if (file === 'cases') {
      const m = manifestOf(x)
      validManifest(x, m)
      verify(
        hasType(x.referenceId?.[0], 'dataset') &&
          hasType(x.controlRef ?? x.referenceId?.[3], 'dataset') &&
          (!x.controlRef || x.referenceId.includes(x.controlRef)) &&
          datasets.find((a) => a.id === x.dataset)?.referenceId.includes(x.controlRef ?? x.referenceId?.[3]),
        key + ' missing lesion or control data source',
      )
      verify(
        x.study === m.study && m.id === x.id && m.objects.some((o) => o.id === x.lesion),
        key + ' case/lesion mismatch',
      )
      verify([x.name, x.label, x.history, x.task, x.explanation].every(bilingual), key + ' incomplete case')
      verify(
        x.referenceId?.length >= (x.controlRef ? 3 : 4) &&
          x.referenceId.some((id) => records.some((r) => r.id === id && r.level === 'case')),
        key + ' missing clinical vignette citation',
      )
    }
    if (file === 'checklist')
      verify(
        lookup(x.anchor, x.dataset) &&
          bilingual(x.instruction) &&
          bilingual(x.title) &&
          x.section &&
          validPreset(
            datasets.find((d) => d.id === x.dataset),
            x.preset,
          ),
        key + ' invalid step',
      )
  }
}
const checkAssets = validateCases({
  json,
  records,
  receipts,
  verify,
  bilingual,
  checkItem,
  datasets,
  inside,
  manifestOf,
  validManifest,
  failures,
})
for (const r of records) {
  const { id, doi, pmid } = r
  for (const prop of [
    'id',
    'type',
    'title',
    'author',
    'year',
    'publisher',
    'apa',
    'url',
    'accessed',
    'location',
  ])
    verify(r[prop], id + ' missing ' + prop)
  for (const k of ['id', 'doi', 'pmid', 'url', 'title'])
    if (r[k]) {
      const key = k + ':' + String(r[k]).trim().toLowerCase()
      verify(!seen.has(key), 'duplicate ' + key)
      seen.add(key)
    }
  verify(
    r.status === 'verified' && /^https:\/\//.test(r.url) && !Number.isNaN(Date.parse(r.accessed)),
    id + ' not verified',
  )
  if (r.type === 'dataset')
    verify(r.license && /^https:\/\//.test(r.licenseUrl), id + ' missing dataset license')
  verify(used.has(id), 'orphan ' + id)
  if (r.type === 'article') verify(doi || pmid, id + ' article has no DOI/PMID')
  if (doi) verify(/^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i.test(doi) && r.apa.includes(doi), id + ' bad DOI')
  if (pmid) verify(/^[1-9]\d{0,8}$/.test(pmid), id + ' bad PMID')
  if (checking && !(incremental && receipts[id]?.fingerprint === hash(r))) {
    if (doi) await delay(1000)
    const receipt = { checked: new Date().toISOString(), fingerprint: hash(r), url: r.url }
    if (doi) {
      const crossref = 'https://api.crossref.org/works/' + doi
      const hit = readUrl(crossref)
      receipt.crossref = { url: crossref, status: hit.status }
      let title, found
      if (hit.status === 404 && r.type === 'dataset') {
        const url = 'https://api.datacite.org/dois/' + doi
        const meta = readUrl(url).json.data.attributes
        receipt.datacite = { url, status: 200, license: meta.rightsList?.[0]?.rightsUri }
        title = meta.titles[0].title
        found = meta.doi
      } else {
        const meta = hit.json.message
        // Crossref can split the exact PubMed title across title/subtitle.
        // Preserve both strings and still require equality of the full title.
        title = meta.title[0]
        if (meta.subtitle?.[0] && norm(title) !== norm(r.title)) {
          receipt.crossref.subtitle = meta.subtitle[0]
          title += ': ' + meta.subtitle[0]
        }
        found = meta.DOI
      }
      receipt.doi = found
      receipt.title = title
    }
    if (pmid) {
      await delay(1050)
      const url =
        'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=' + pmid + '&retmode=json'
      const pm = readUrl(url).json.result[pmid]
      receipt.pubmed = {
        url,
        pmid: pm.uid,
        title: pm.title,
        doi: pm.articleids.find((a) => a.idtype === 'doi')?.value,
      }
    }
    if (r.type === 'standard') {
      // Standards are versioned HTML, not journal identifiers. Preserve the
      // independently fetched receipt; the CLI network can block NEMA.
      const web = JSON.parse(readFileSync('scripts/standard-evidence.json', 'utf8')).find((x) => x.id === id)
      if (!web || web.probe !== r.probe || web.url !== r.url || !web.sha256)
        throw Error('Recheck technical standard ' + id)
      receipt.web = web
      receipt.checked = web.checked
      console.log('Using document receipt (not a live DOI lookup):', id, web.checked)
    } else if (!doi && !pmid) {
      const res = execFileSync(
        'curl',
        ['--fail', '--silent', '--show-error', '--location', '--max-time', '35', '--retry', '2', r.url],
        { maxBuffer: 8 * 1024 * 1024 },
      )
      verify(
        res.length > 500 &&
          res
            .toString()
            .toLowerCase()
            .includes(r.probe?.toLowerCase() || r.title.toLowerCase()),
        id + ' missing title marker',
      )
      receipt.web = { bytes: res.length, sha256: createHash('sha256').update(res).digest('hex') }
    }
    receipts[id] = receipt
    console.log('Looked up', id, receipt.title || receipt.pubmed?.title || r.url)
  }
  const p = receipts[id]
  verify(
    p && p.fingerprint === hash(r) && p.url === r.url && Date.parse(p.checked) > 0,
    id + ' missing or stale evidence; run npm run verify:refs',
  )
  if (r.type === 'standard')
    verify(
      p?.web?.url === r.url && p?.web?.probe === r.probe && p?.web?.sha256?.length === 64,
      id + ' no standard receipt',
    )
  if (doi)
    verify(
      p?.doi?.toLowerCase() === doi.toLowerCase() &&
        norm(p.title) === norm(r.title) &&
        p.crossref?.url === 'https://api.crossref.org/works/' + doi &&
        (p.crossref?.status === 200 ||
          (r.type === 'dataset' &&
            p.crossref?.status === 404 &&
            p.datacite?.status === 200 &&
            p.datacite?.url === 'https://api.datacite.org/dois/' + doi)),
      id + ' DOI/title mismatch',
    )
  if (pmid)
    verify(
      p?.pubmed?.pmid === pmid &&
        norm(p.pubmed.title) === norm(r.title) &&
        (!doi || p.pubmed.doi?.toLowerCase() === doi.toLowerCase()),
      id + ' PMID/title/DOI mismatch',
    )
  if (!doi && !pmid) verify(p?.web?.bytes > 500, id + ' no web receipt')
}
for (const id of Object.keys(receipts))
  verify(
    records.some((r) => r.id === id),
    'orphan receipt ' + id,
  )
checkAssets()
if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
if (checking) writeFileSync(receiptFile, JSON.stringify(receipts, null, 2) + '\n')
if (process.argv.includes('--report')) {
  // Always build the index from the same validated receipts as the viewer.
  // Preserve actual lookup dates, even for incremental and offline checks.
  const evidence = records.map(({ id }) => ({ id, ...receipts[id] }))
  const report = {
    scope:
      'Index of the dated receipts in src/data/verification.json. Not a separate clinical review. Web-only sources keep their own access dates and fingerprints.',
    indexedUTC: new Date().toISOString(),
    directCrossref: evidence.filter((x) => x.crossref?.status === 200).length,
    crossref404ThenDataCite: evidence.filter((x) => x.crossref?.status === 404 && x.datacite?.status === 200)
      .length,
    doi: evidence
      .filter((x) => x.doi)
      .map(({ id, checked, doi, title, crossref, datacite }) => ({
        id,
        checked,
        doi,
        title,
        crossref,
        datacite,
      })),
    pmid: evidence.filter((x) => x.pubmed).map(({ id, checked, pubmed }) => ({ id, checked, ...pubmed })),
    web: evidence
      .filter((x) => x.web)
      .map(({ id, checked, web, url }) => ({ id, checked, url, sha256: web.sha256 })),
  }
  writeFileSync('docs/qa/online-identifiers.json', JSON.stringify(report, null, 2) + '\n')
}
console.log(
  'References OK:',
  records.length,
  'verified;',
  count,
  'items;',
  datasets.length,
  'atlas dataset(s); no duplicates or orphans.',
  json('pathology').length,
  'pathology cases. Credits, privacy, assets and lesion anchors OK.',
)
