import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'

const read = (s) => readFileSync('public/' + s)
const digest = (a) => createHash('sha256').update(a).digest('hex')
const config = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'))
const reviewed = config('release.json')
const inputs = config('inputs.json')
const screen = config('../../docs/qa/pixels.json')
const allowed = new Set(['CC0 1.0', 'Public domain', 'CC BY 4.0', 'CC BY-SA 4.0', 'CC BY-NC-SA 4.0'])
const fieldName =
  /patient|patientid|issuerofpatientid|birth|accession|medicalrecord|hospitalnumber|address|institutionname|dob$|uid$|referringphysician|operatorname|email|(?:^|_)mrn|(?:^|_)ssn|phone|studydate|acquisitiondate|dicomtag|^phi$|ngaysinh|hoten|mabenhnhan|sodienthoai/i
const sensitive =
  /(?:\b(?:Patient[ _-]?(?:ID|Name|BirthDate)|MRN|DOB|Accession[ _-]?Number|Họ và tên|Mã (?:bệnh nhân|BN)|Ngày sinh|Điện thoại)\s*[:=]|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\b1\.2\.840\.|\b2\.25\.)\d+\.?\d+|(?:\+84|0)[ .-]?(?:[35789])(?:[. -]?\d){8}\b|\(?0010[, ]?00(?:10|20|30)\)?|\b(?:MedPix|medpix\.nlm)\b)/iu
const clean = (x) => {
  if (typeof x === 'string') return !sensitive.test(x)
  if (!x || typeof x !== 'object') return true
  return Object.entries(x).every(
    ([k, v]) => !fieldName.test(k.normalize('NFD').replace(/[^a-zA-Z0-9_]/g, '')) && clean(v),
  )
}
const assetPath = (url) =>
  typeof url === 'string' && /^(cases|models|volumes)\/[\w./+-]+$/.test(url) && !url.includes('..')

// A license on a web page is not enough: the curated release, the citation
// receipt, the selected original, and the visible credit must all agree.
export function validateCases(ctx) {
  const {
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
  } = ctx
  const byId = (id) => records.find((r) => r.id === id)
  const cases = json('pathology'),
    credits = json('attribution'),
    lists = json('pathology-checklists')
  const control = (key) => credits.find((x) => x.id === key)
  const paths = new Map()
  const stills = new Set()
  const manifests = new Set()
  const register = (item) => {
    const m = manifestOf(item)
    const review = reviewed.files[m.id]
    verify(clean(m), m.id + ': identifying data in manifest')
    verify(
      review?.study === m.study && review?.manifestSha256 === digest(read(item.manifest)),
      m.id + ': changed manifest, missing privacy / pixel check',
    )
    paths.set(m.id, m)
    manifests.add(item.manifest)
    return m
  }
  const published = (credit) => {
    const r = byId(credit.sourceId)
    const release = reviewed.releases.find((x) => x.id === credit.sourceId)
    const what = credit.id
    verify(clean(credit), what + ' contains a patient identifier or prohibited source')
    if (credit.additionalSource)
      verify(
        credit.referenceId?.includes(credit.additionalSource) &&
          reviewed.releases.some((x) => x.id === credit.additionalSource),
        what + ' unknown additional source',
      )
    verify(
      r?.type === 'dataset' &&
        release &&
        r.url === release.url &&
        credit.source === r.url &&
        credit.referenceId?.includes(credit.sourceId) &&
        credit.study?.trim() &&
        credit.author?.trim() &&
        credit.author === r.author &&
        credit.accessed === r.accessed &&
        bilingual(credit.changes),
      what + ' missing author, source, case ID, date or changes',
    )
    verify(
      allowed.has(credit.license) &&
        credit.license === r?.license &&
        credit.derivativeLicense === credit.license &&
        credit.licenseUrl === r?.licenseUrl &&
        release?.license === credit.license &&
        release?.licenseUrl === credit.licenseUrl,
      what + ' unsupported or mismatched license / derivative',
    )
    const input = inputs[credit.image && what.startsWith('normal-') ? 'normal-pelvis' : what]
    if (input)
      verify(
        input.license === credit.license && (input.study ?? input.record) === credit.study,
        what + ' differs from licensed original',
      )
    if (credit.image) stills.add(credit.image)
  }
  for (const r of reviewed.releases) {
    const src = byId(r.id),
      rec = receipts[r.id]
    verify(
      src &&
        allowed.has(src.license) &&
        r.license === src.license &&
        r.url === src.url &&
        r.licenseUrl === src.licenseUrl,
      r.id + ' missing approved release',
    )
    if (rec?.datacite)
      verify(
        rec.datacite.license?.replace(/\/legalcode\/?$/, '').replace(/\/$/, '') ===
          r.licenseUrl.replace(/\/$/, ''),
        r.id + ' license disagrees with DataCite',
      )
  }
  for (const x of [...credits, ...cases]) published(x)
  for (const x of json('cases')) verify(clean(x), x.id + ' contains identifying data or a prohibited source')
  for (const d of datasets) {
    // A new data-only atlas may explicitly reuse a previously attributed source.
    const ref =
      control(d.id) ??
      credits.find((x) => x.sourceId === d.referenceId?.[0] && x.study === manifestOf(d).study)
    verify(ref && ref.sourceId === d.referenceId?.[0], d.id + ' missing image and model attribution')
    if (ref?.id === d.id) register(d)
  }
  verify(
    cases.length >= 8 && new Set(cases.map((c) => c.id)).size === cases.length,
    'invalid pathology catalogue',
  )
  for (const system of ['neuro', 'chest', 'abdomen', 'msk'])
    verify(cases.filter((c) => c.system === system).length >= 2, 'missing cases for ' + system)
  for (const set of lists) {
    verify(
      cases.some((c) => c.checklist === set.id) &&
        bilingual(set) &&
        set.steps?.length >= 3 &&
        new Set(set.steps?.map((s) => s.id)).size === set.steps?.length &&
        set.steps.every(
          (x) =>
            bilingual(x) &&
            x.referenceId?.length &&
            x.referenceId.every((id) => set.referenceId?.includes(id)) &&
            x.referenceId.some((id) => byId(id)?.type === 'article'),
        ),
      set.id + ' incomplete reading checklist',
    )
  }
  for (const c of cases) {
    const key = 'pathology ' + c.id
    verify(
      Array.isArray(c.referenceIds) && JSON.stringify(c.referenceIds) === JSON.stringify(c.referenceId),
      key + ' referenceIds must match referenceId',
    )
    verify(
      bilingual(c.name) &&
        c.name.latin?.trim() &&
        bilingual(c.region) &&
        bilingual(c.context) &&
        bilingual(c.accuracy) &&
        ['basic', 'intermediate', 'advanced'].includes(c.difficulty) &&
        ['separate', 'cohort', 'same'].includes(c.historyType) &&
        ['CT', 'MRI', 'X-ray'].includes(c.modality) &&
        ['still', 'volume'].includes(c.dataType) &&
        c.distractors?.length === 3 &&
        c.distractors.every(bilingual) &&
        new Set([c.name, ...c.distractors].map((x) => x.vi)).size === 4 &&
        lists.some((x) => x.id === c.checklist),
      key + ' incomplete case',
    )
    const clinical = new Set()
    for (const k of ['history', 'signs', 'location', 'differential', 'pitfalls', 'classification']) {
      const block = c[k] ?? {}
      checkItem(block, key + ' ' + k)
      verify(
        bilingual(block) && block.referenceId?.every((id) => c.referenceId?.includes(id)),
        key + ' incomplete ' + k,
      )
      for (const id of block.referenceId ?? []) {
        const r = byId(id)
        if (r?.type === 'article' && r.level !== 'case' && (r.doi || r.pmid)) clinical.add(id)
      }
    }
    verify(clinical.size >= 2, key + ' needs two distinct medical sources beyond images and vignettes')
    const partner = control(c.control)
    verify(
      partner && c.referenceId?.includes(partner.sourceId) && partner.study !== c.study,
      key + ' missing control credit',
    )
    if (c.additionalSource)
      verify(
        c.referenceId?.includes(c.additionalSource) &&
          reviewed.releases.some((r) => r.id === c.additionalSource),
        key + ' missing upstream source',
      )
    if (!assetPath(c.manifest)) {
      verify(false, key + ' bad manifest')
      continue
    }
    const m = register(c)
    verify(
      m.id === c.id && m.model.url === c.model && m.objects.some((o) => o.id === c.lesion),
      key + ' wrong mesh',
    )
    if (c.dataType === 'still') {
      verify(
        m.illustration &&
          c.modality === 'X-ray' &&
          !m.ct &&
          !m.sequences &&
          !c.volume &&
          !c.lesionMesh &&
          assetPath(c.image) &&
          partner?.image &&
          c.zone?.length === 5 &&
          c.zone.slice(0, 4).every((x) => x > 0 && x < 1) &&
          Number.isFinite(c.zone[4]) &&
          control(c.modelCredit)?.study === m.study &&
          control(c.modelCredit)?.sourceId !== c.sourceId,
        key + ' illustrative zone must be separate from real scans',
      )
    } else {
      validManifest(c, m)
      verify(
        !m.illustration &&
          c.modality !== 'X-ray' &&
          c.study === m.study &&
          !c.image &&
          !c.zone &&
          c.volume === (m.ct ?? m.sequences?.[c.defaultPreset]?.image)?.url &&
          c.lesionMesh === m.model.url &&
          inside(c.readPoint, m.dims) &&
          inside(c.controlAnchor, paths.get(c.control)?.dims ?? []) &&
          c.control === c.dataset &&
          c.initialPoint?.every((x, i) => x === m.objects.find((o) => o.id === c.lesion)?.point[i]),
        key + ' wrong scan/segmentation, anchor or control',
      )
      if (m.sequences)
        for (const [k, s] of Object.entries(m.sequences))
          verify(c.sequences?.[k] === s.image.url, key + ' wrong sequence ' + k)
    }
  }
  const checkAssets = () => {
    if (failures.length) return
    const expected = new Set(manifests)
    const seen = new Set()
    const review = reviewed.pixelReview
    const pixels = (path, hash, planes) => {
      const r = screen.files.find((x) => x.file === path)
      const signed = review?.cleared?.[path] ?? []
      verify(
        r?.sha256 === hash &&
          r.planes === planes &&
          Array.isArray(r.flagged) &&
          r.flagged.every((z) => Number.isInteger(z) && z >= 1 && z <= planes) &&
          JSON.stringify(signed) === JSON.stringify(r.flagged) &&
          review?.reviewed &&
          review?.disposition,
        path + ' requires a new pixel screen and visual review',
      )
      seen.add(path)
    }
    for (const path of stills) {
      if (!assetPath(path)) {
        verify(false, 'Unknown still')
        continue
      }
      const b = read(path),
        tag = 'xray/' + path.split('/').at(-1).split('.')[0]
      expected.add(path)
      pixels(path, digest(b), 1)
      verify(
        digest(b) === reviewed.files[tag]?.sha256 && path.includes(digest(b).slice(0, 10)),
        path + ' changed pixels, recheck original',
      )
      // Accept only one lossless VP8L chunk. No EXIF, XMP, GPS, ancillary or trailing chunks.
      verify(
        b.toString('ascii', 0, 4) === 'RIFF' &&
          b.toString('ascii', 8, 16) === 'WEBPVP8L' &&
          b.readUInt32LE(4) + 8 === b.length &&
          20 + b.readUInt32LE(16) + (b.readUInt32LE(16) % 2) === b.length,
        path + ' possible embedded metadata or unsupported codec',
      )
    }
    for (const m of paths.values()) {
      const files = [
        m.model,
        m.labels,
        m.preview,
        m.ct,
        ...Object.values(m.sequences ?? {}).flatMap((s) => [s.preview, s.image]),
      ]
      for (const f of files.filter(Boolean)) {
        if (!assetPath(f.url)) {
          verify(false, m.id + ' external path')
          continue
        }
        const b = read(f.url)
        expected.add(f.url)
        verify(b.length === f.bytes && digest(b) === f.sha256, f.url + ' changed file SHA-256')
        if (f === m.ct || Object.values(m.sequences ?? {}).some((s) => s.image === f))
          pixels(f.url, f.sha256, m.dims[2])
        if (f === m.model) {
          const glb = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)))
          verify(
            clean(glb) &&
              !glb.images &&
              !glb.buffers.some((x) => x.uri) &&
              glb.nodes.length === m.objects.length &&
              m.objects.every((o) =>
                glb.nodes.some((n) => n.extras?.id === o.id && n.name === 'label_' + o.id),
              ),
            m.id + ' untrusted mesh metadata',
          )
          continue
        }
        const a = gunzipSync(b, { maxOutputLength: 160 * 1024 * 1024 })
        verify(
          !(b[3] & 0x1e) &&
            a.readUInt32LE(0) === 348 &&
            a.readFloatLE(108) === 352 &&
            a.toString('ascii', 344, 347) === 'n+1' &&
            [
              [4, 32],
              [148, 252],
              [328, 344],
              [348, 352],
            ].every(([i, j]) => a.subarray(i, j).every((x) => x === 0)),
          f.url + ' identifying header, text or extension present',
        )
        if (f === m.labels) {
          const [nx, ny, nz] = m.dims
          verify(
            a.length === 352 + nx * ny * nz &&
              m.objects.every((o) => {
                const [x, y, z] = o.point
                return a[352 + x + nx * (y + ny * z)] === o.id
              }),
            m.id + ' bad segmentation at an anchor',
          )
        }
      }
    }
    verify(
      seen.size === screen.files.length &&
        Object.keys(review?.cleared ?? {}).every((k) => seen.has(k)) &&
        screen.total === screen.files.reduce((total, f) => total + f.planes, 0) &&
        screen.flagged === screen.files.reduce((total, f) => total + f.flagged.length, 0),
      'orphan or invalid pixel screen record',
    )
    for (const root of ['cases', 'volumes', 'models']) {
      for (const f of readdirSync('public/' + root, { recursive: true, withFileTypes: true })) {
        if (f.isDirectory()) continue
        const path = (f.parentPath + '/' + f.name).replaceAll('\\', '/').split('public/').at(-1)
        verify(f.isFile() && expected.has(path), 'not safe to publish unlisted file: ' + path)
      }
    }
  }
  return checkAssets
}
