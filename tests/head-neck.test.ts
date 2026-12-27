import { test, expect, describe, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import cells from '../src/data/structures.json'
import proof from '../src/data/verification.json'
import { datasets, type Dataset, type Manifest } from '../src/lib/catalog'
import { checklist, questions } from '../src/lib/learning'
import { voxelToWorld } from '../src/lib/space'
import { integrate, projectPoint } from '../src/lib/projection'
import { filmViews, filmView, filmQueue, readFilmMarks, readRay, scoreRay } from '../src/lib/filmStudy'
import {
  filmScope,
  startFilmQuiz,
  loadFilmNotes,
  updateFilmNotes,
  useFilm,
  resetView,
} from '../src/stores/film'
import { get, change, shownames } from '../src/stores/study'
import type { Volume } from '../src/lib/volume'

const meta = (d: Dataset): Manifest => JSON.parse(readFileSync('public/' + d.manifest, 'utf8'))
const bytes = (path: string) => gunzipSync(readFileSync('public/' + path)).subarray(352)
function volume(d: Dataset): Volume {
  const m = meta(d)
  const ct = bytes(m.ct!.url)
  const grid = { dims: m.dims, spacing: m.spacing }
  return {
    ...grid,
    key: d.id,
    meta: m,
    hu: true,
    modality: 'CT',
    quality: 'full',
    labels: bytes(m.labels.url),
    image: { ...grid, values: new Int16Array(ct.buffer, ct.byteOffset, ct.byteLength / 2) },
  }
}
const hn = cells.filter((s) => s.headNeck != null)
const concepts = (ids: string[]) =>
  new Set(hn.filter((s) => ids.includes(s.dataset)).map((s) => s.headNeck!.concept))
const byId = (id: string) => datasets.find((d) => d.id === id)!
describe('Head, face and neck atlas pack', () => {
  test('coverage counts concepts, not hemispheres, duplicates or interpolated sections', () => {
    expect(hn).toHaveLength(62)
    expect(concepts(datasets.map((d) => d.id)).size).toBe(35)
    expect(concepts(['head', 'face', 'cervical']).size).toBe(24)
    expect(concepts(['brain', 'neck-mr']).size).toBe(18)
    expect(new Set(hn.map((s) => s.headNeck!.section)).size).toBe(4)
    expect(
      hn.filter((s) => s.headNeck!.concept === 'ijv').map((s) => [s.dataset, s.id, s.origin.coverage]),
    ).toEqual([['face', 12, 'partial']])
    expect(concepts(['neck-mr']).has('C1')).toBe(false)
    expect(byId('brain').transferred).toContain('T2')
    expect(byId('head').planes!.map((p) => p.preset)).toEqual(expect.arrayContaining(['bone', 'brain']))
  })
  test('every claim, training target and spot check is linked to evidence', () => {
    for (const s of hn) {
      const info = s.headNeck!
      expect(info.check.expertConfirmed).toBe(false)
      expect(info.check.method).toBe('visual-technical')
      expect(s.verification).toBe('automatic')
      expect(s.clinical.vi).toContain('chưa được chuyên gia xác nhận')
      expect(s.referenceIds).toEqual(s.referenceId)
      expect(questions.find((q) => q.dataset === s.dataset && q.answer === s.id)?.referenceId).toEqual(
        s.referenceId,
      )
      expect(Object.keys(info.fields)).toEqual(
        expect.arrayContaining(['location', 'relations', 'pitfall', 'ct', 'mri']),
      )
      for (const field of Object.values(info.fields)) {
        if (!field) continue
        expect(field.vi && field.en).toBeTruthy()
        expect(field.referenceIds.length).toBeGreaterThan(0)
        for (const id of field.referenceIds) {
          expect(Object.hasOwn(proof, id)).toBe(true)
          expect(s.referenceIds).toContain(id)
        }
      }
      expect(byId(s.dataset).visualSamples).toContain(s.id)
      const m = meta(byId(s.dataset))
      expect(m.objects.find((o) => o.id === s.id)?.point[2]).toBe(info.check.index)
      expect(s.origin.sourceId).toBe(byId(s.dataset).referenceId[0])
    }
  })
  test('the packaged skull excludes unsupported chin fragments without extending the jaw mask', () => {
    const m = meta(byId('head'))
    const mask = bytes(m.labels.url)
    const { skullConsensus: audit } = JSON.parse(
      readFileSync('docs/head-neck/provenance/head.json', 'utf8'),
    )
    const [x, y, z] = m.dims
    expect(audit.support).toBe('head:skull')
    expect(audit.zoneThroughZInclusive).toBe(57)
    expect(audit.removedByZ).toHaveLength(z)
    expect(audit.removedByZ.reduce((a: number, b: number) => a + b, 0)).toBe(
      audit.excludedNoSupport + audit.disconnected,
    )
    expect(mask.indexOf(1)).toBeGreaterThanOrEqual(x * y * audit.firstSupportedSkullZ)
    expect(audit.firstSupportedSkullZ).toBe(44)
    const counts = new Uint32Array(6)
    for (const id of mask) counts[id]++
    expect(counts[1]).toBe(audit.before - audit.excludedNoSupport - audit.disconnected)
    expect(counts[1]).toBe(audit.retained)
    expect([...counts.slice(1)]).toEqual([196339, 388266, 20361, 14580, 5075])
  })
  test('native MR sagittals, nearest-neighbour labels and five grouped discs are distinguished', () => {
    const d = byId('neck-mr'),
      m = meta(d),
      mask = bytes(m.labels.url)
    expect(m.dims).toEqual([37, 217, 241])
    expect(d.initialAxis).toBe('sagittal')
    expect(d.planes!.every((p) => p.point[0] % 3 === 0)).toBe(true)
    expect(new Set(d.planes!.map((p) => p.point[0])).size).toBe(d.planes!.length)
    for (const p of d.planes!) {
      const [x, y, z] = p.point
      expect(mask[x + m.dims[0] * (y + m.dims[1] * z)]).toBe(p.anchor)
    }
    expect(Object.keys(m.sequences!)).toEqual(['SE 3500-106'])
    let errors = 0
    for (let i = 0; i < mask.length; i++) {
      const x = i % 37
      if (mask[i] !== mask[i - x + 3 * Math.round(x / 3)]) errors++
    }
    expect(errors).toBe(0)
    expect(m.objects.find((o) => o.id === 8)?.sources).toContain('intervertebral_discs:components-1-5')
  })
  test('paired landmarks are on the same real slices, not single-label stand-ins', () => {
    for (const [id, key, targets] of [
      ['brain', 'ganglia-thalamus', [1, 2, 3, 4, 5, 6, 7, 8, 15]],
      ['face', 'c1-c2', [13, 14]],
      ['cervical', 'c1-c2', [1, 2]],
      ['face', 'laryngeal-air', [7, 9]],
      ['face', 'carotids', [10, 11]],
    ] as const) {
      const d = byId(id),
        m = meta(d),
        n = m.dims[0] * m.dims[1]
      const level = d.planes!.find((p) => p.id === key)!.point[2]
      const present = new Set(bytes(m.labels.url).subarray(n * level, n * (level + 1)))
      for (const target of targets) expect(present.has(target), key + ': ' + target).toBe(true)
    }
  })
})

describe('DRR only, with real label projection and separate scoring', () => {
  for (const id of ['head', 'face', 'cervical']) {
    const d = byId(id)
    test(id + ': both approved views only expose configured landmarks crossed by the sampled ray', () => {
      const v = volume(d)
      expect(filmViews(d)!.map((v) => v.angle)).toEqual([0, 90])
      for (const view of filmViews(d)!) {
        const r = integrate({ image: v.image, labels: v.labels, highest: v.meta!.objects.length }, view.angle)
        const steps = checklist.filter((step) => step.dataset === id && step.projection === view.angle)
        expect(steps.length).toBeGreaterThan(0)
        expect(steps.every((s) => view.labels.includes(s.anchor))).toBe(true)
        expect(view.practice.every((n) => view.labels.includes(n))).toBe(true)
        expect(new Set(view.practice).size).toBe(view.practice.length)
        for (const target of view.labels) {
          const item = hn.find((s) => s.dataset === id && s.id === target)!
          expect(['bone', 'other']).toContain(item.category)
          if (item.category === 'other') expect(['maxsinus', 'frontal']).toContain(item.headNeck!.concept)
          const point = v.meta!.objects.find((o) => o.id === target)!.point
          const [x, y] = projectPoint(r.g, voxelToWorld(point, v))
          const pin = readRay(r, view, [(x + 0.5) / r.g.width, (y + 0.5) / r.g.height])!
          expect(pin.ids).toContain(target)
          expect(pin.ids.every((n) => view.labels.includes(n))).toBe(true)
          expect(scoreRay({ targets: [target], hits: [] }, {}, 1, pin).run.hits).toEqual([true])
        }
        expect(readRay(r, view, [-0.2, 0.4])).toBeUndefined()
        expect(readRay(r, filmView(d, 45)!, [0.5, 0.5])).toBeUndefined()
      }
      expect(filmView(d, -90)?.labels).toEqual([])
      expect(filmView(d, 45)?.labels).toEqual([])
    })
  }
  test('a multi-hit, a miss, and time expiry are each graded once without touching CT review', () => {
    const view = filmView(byId('cervical'), 0)!
    const a = scoreRay({ targets: [4, 3, 5], hits: [], until: 120 }, {}, 50, { at: [0.5, 0.5], ids: [3, 4] })
    const b = scoreRay(a.run, a.review, 80, { at: [0.7, 0.8], ids: [] })
    const c = scoreRay(b.run, b.review, 120, { at: [0.5, 0.5], ids: [5] })
    expect(c.run.hits).toEqual([true, false, false])
    expect(c.review[3].due).toBe(600080)
    expect(scoreRay(c.run, c.review, 130)).toEqual(c)
    expect(filmQueue(view, c.review, 130, 'missed').sort()).toEqual([3, 5])
    expect(filmQueue(view, c.review, 700000, 'ask')).toEqual([3, 5])
    expect(filmQueue(view, c.review, 130, 'exam').sort()).toEqual([3, 4, 5])
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    get().chooseDataset(byId('thorax'))
    loadFilmNotes()
  })
  test('notes are bound to detector and angle, reject corrupt input, and never persist on local files', () => {
    const db = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => db.get(k),
      setItem: (k: string, v: string) => db.set(k, v),
    })
    expect(
      readFilmMarks([
        { at: [0, 1], text: 'x' },
        { at: [0.1, 0.2], from: [NaN, 2], text: 'x' },
      ]),
    ).toHaveLength(0)
    const d = byId('face')
    get().chooseDataset(d)
    change({ layout: 'projection', volume: volume(d), projectionAngle: 90 })
    const scope = filmScope(get())
    loadFilmNotes(scope)
    updateFilmNotes([{ at: [0.3, 0.4], from: [0.6, 0.7], text: 'A' }])
    expect(db.size).toBe(1)
    change({ projectionAngle: 0 })
    loadFilmNotes(filmScope(get()))
    expect(useFilm.getState().marks).toEqual([])
    change({ projectionAngle: 90 })
    loadFilmNotes(scope)
    expect(useFilm.getState().marks[0].text).toBe('A')
    expect(startFilmQuiz()).toBe(true)
    expect(shownames(get())).toBe(false)
    resetView()
    expect(get().projectionAngle).toBe(90)
    expect(get().layout).toBe('projection')
    expect(get().selected).toBe(0)
    change({ isLocal: true, mode: 'explore' })
    expect(filmScope(get())).toBeUndefined()
    expect(startFilmQuiz()).toBe(false)
    updateFilmNotes([{ at: [0.1, 0.1], text: 'not persisted' }])
    expect([...db.values()].join('')).not.toContain('not persisted')
    expect(filmView(byId('thorax'), 0)).toBeUndefined()
  })
})
