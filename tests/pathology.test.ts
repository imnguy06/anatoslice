import { expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { byId } from '../src/lib/references'
import { datasets, type Manifest } from '../src/lib/catalog'
import { schedule } from '../src/lib/learning'
import { bounds, voxelToWorld, type V } from '../src/lib/space'
import { type Volume } from '../src/lib/volume'
import {
  credits,
  diseases,
  disease,
  matchesTarget,
  mapControl,
  nextCase,
  readingLists,
  volumeCredit,
} from '../src/lib/pathology'

const json = (name: string) => JSON.parse(readFileSync(name, 'utf8'))
const manifest = (path: string): Manifest => json('public/' + path)
function model(m: Manifest): Volume {
  const labels = gunzipSync(readFileSync('public/' + m.labels.url)).subarray(352)
  return {
    dims: m.dims,
    spacing: m.spacing,
    meta: m,
    labels,
    quality: 'full',
    image: { dims: m.dims, spacing: m.spacing, values: new Int16Array(0) },
    key: m.id,
    hu: !!m.ct,
    modality: m.sequences ? 'MRI' : m.illustration ? 'X-ray' : 'CT',
  }
}
function near(point: V, expected: V) {
  point.forEach((x, i) => expect(x).toBeCloseTo(expected[i], 6))
}

it('has four balanced systems, separately sourced steps, and at least two clinical papers per case', () => {
  for (const system of ['neuro', 'chest', 'abdomen', 'msk'])
    expect(diseases.filter((c) => c.system === system).length).toBeGreaterThanOrEqual(2)
  for (const c of diseases) {
    const fields = [c.signs, c.location, c.classification, c.pitfalls, c.differential]
    const clinical = fields
      .flatMap((x) => x.referenceId)
      .map(byId)
      .filter((x) => x.type === 'article' && x.level !== 'case' && (x.pmid || x.doi))
    expect(new Set(clinical).size, c.id).toBeGreaterThanOrEqual(2)
    expect(c.study).not.toBe(credits.find((x) => x.id === c.control)?.study)
    const steps = readingLists.find((x) => x.id === c.checklist)!.steps
    expect(steps.every((x) => x.referenceId.some((id) => byId(id).type === 'article'))).toBe(true)
  }
})

for (const c of diseases) {
  it(c.id + ': verifies the GLB audit, image attribution and the exact scoring space', () => {
    const m = manifest(c.manifest),
      v = model(m)
    const qa = json('docs/qa/' + c.id + '.json')
    expect(qa.sha256).toBe(m.model.sha256)
    expect(qa.maxMm).toBeLessThan(1.5)
    expect(qa.structures.map((x: { id: number }) => x.id)).toContain(c.lesion)
    expect(volumeCredit(v)?.source).toBe(c.source)
    expect(volumeCredit(v, true)?.study).toBe(m.study)
    if (c.image) {
      const [x, y, rx, ry, angle] = c.zone!
      const a = (angle * Math.PI) / 180
      expect(m.illustration).toBe(true)
      expect(m.study).not.toBe(c.study)
      expect(m.ct ?? m.sequences).toBeUndefined()
      expect(c.volume || c.lesionMesh).toBeFalsy()
      expect(matchesTarget(c, v, [x, y, 0])).toBe(true)
      expect(matchesTarget(c, v, [x + 0.92 * rx * Math.cos(a), y + 0.92 * rx * Math.sin(a), 0])).toBe(true)
      expect(matchesTarget(c, v, [x - 1.05 * ry * Math.sin(a), y + 1.05 * ry * Math.cos(a), 0])).toBe(false)
      expect(matchesTarget(c, v, [0, 0, 0])).toBe(false)
      return
    }
    const control = manifest(datasets.find((x) => x.id === c.control)!.manifest)
    const p = voxelToWorld(c.initialPoint as V, v),
      q = voxelToWorld(c.controlAnchor as V, control)
    expect(c.study).toBe(m.study)
    expect(m.convention).toBe('RAS')
    expect(c.initialPoint).toEqual(m.objects.find((o) => o.id === c.lesion)?.point)
    expect(matchesTarget(c, v, p)).toBe(true)
    expect(matchesTarget(c, v, voxelToWorld(m.objects.find((o) => o.id === 1)!.point, v))).toBe(false)
    expect(matchesTarget(c, v, [-10, -10, -10])).toBe(false)
    near(mapControl(p, c, v, control), q)
    near(mapControl(q, c, v, control, true), p)
    const size = bounds(v)
    for (const t of [0, 0.15, 0.6, 0.99, 1]) {
      const pt: V = [t * size[0], (1 - t) * size[1], t * size[2]]
      const other = mapControl(pt, c, v, control)
      near(mapControl(other, c, v, control, true), pt)
    }
    for (const { image } of Object.values(m.sequences ?? {})) {
      const a = gunzipSync(readFileSync('public/' + image.url))
      expect([42, 44, 46].map((k) => a.readInt16LE(k))).toEqual(m.dims)
      ;[80, 84, 88].forEach((k, i) => expect(a.readFloatLE(k)).toBeCloseTo(m.spacing[i], 5))
    }
  })
}

it('assigns the T2 pane to its own release, not the T1 model or the current lesson', () => {
  const v = model(manifest('volumes/brain/manifest.json'))
  v.modality = 'MRI T2'
  expect(volumeCredit(v)?.sourceId).toBe('mni-t2')
  expect(volumeCredit(v, true)?.sourceId).toBe('cerebra')
  expect(volumeCredit({ ...v, meta: undefined, key: 'local' })).toBeUndefined()
})

it('offers due cases before unseen ones and only unresolved errors in review mode', () => {
  const now = 1000000000
  const incorrect = schedule(undefined, false, now)
  expect(nextCase({}, now, '', true)).toBeUndefined()
  const review = { stroke: incorrect, neck: schedule(undefined, true, now) }
  expect(nextCase(review, now, 'stroke', true)).toBe(disease('stroke'))
  expect(nextCase(review, now, '')?.id).not.toMatch(/^(neck|stroke)$/)
  expect(nextCase(review, now + 600000, '')?.id).toBe('stroke')
  review.stroke = schedule(review.stroke, true, now + 600000)
  expect(review.stroke).toMatchObject({ hits: 1, trials: 2, streak: 1, due: now + 600000 + 86400000 })
  expect(nextCase(review, now + 600000, '', true)).toBeUndefined()
})

it('blocks gaps in the case record, license, PHI, source integrity and control mapping', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'anatoslice-pathology-'))
  try {
    cpSync('src/data', join(cwd, 'src/data'), { recursive: true })
    symlinkSync(resolve('public'), join(cwd, 'public'), 'dir')
    const check = (delta: Record<string, unknown>, msg: RegExp) => {
      const records = diseases.map((c, i) => (i ? c : { ...c, ...delta }))
      writeFileSync(join(cwd, 'src/data/pathology.json'), JSON.stringify(records))
      expect(() =>
        execFileSync(process.execPath, [resolve('scripts/check-refs.mjs')], { cwd, stdio: 'pipe' }),
      ).toThrow(msg)
    }
    check({ license: '' }, /license/)
    check({ license: 'CC BY-NC-ND 4.0' }, /unsupported or mismatched/)
    check({ author: '' }, /missing author/)
    check({ source: '' }, /missing author, source/)
    check({ referenceId: [] }, /missing referenceId/)
    check({ PatientName: 'SYNTHETIC' }, /patient identifier/)
    check({ marker: '(0010,0020)' }, /patient identifier/)
    check({ marker: 'MedPix' }, /prohibited source/)
    check({ controlAnchor: [-42, 0, 1] }, /anchor or control/)
    const fields = ['history', 'signs', 'location', 'differential', 'pitfalls', 'classification'] as const
    check(
      Object.fromEntries(fields.map((k) => [k, { ...diseases[0][k], referenceId: [diseases[0].sourceId] }])),
      /needs two distinct medical sources/,
    )
    writeFileSync(join(cwd, 'src/data/pathology.json'), JSON.stringify(diseases))
    const bad = structuredClone(readingLists)
    bad[0].steps[0].referenceId = []
    writeFileSync(join(cwd, 'src/data/pathology-checklists.json'), JSON.stringify(bad))
    expect(() =>
      execFileSync(process.execPath, [resolve('scripts/check-refs.mjs')], { cwd, stdio: 'pipe' }),
    ).toThrow(/missing referenceId/)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}, 30000)
