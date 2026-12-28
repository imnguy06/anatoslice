import { describe, test, expect, afterEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import {
  acceptsGuess,
  advanceExam,
  newExam,
  examResults,
  neutralPoint,
  quizById,
  validExam,
} from '../src/lib/drills'
import {
  chestRatio,
  widthOf,
  handlePositions,
  insideFilm,
  measurementAt,
  guidesFor,
  type Widths,
} from '../src/lib/measurements'
import { questions, deck } from '../src/lib/learning'
import { datasets, primary, allStructures, type Manifest } from '../src/lib/catalog'
import { labelAt, type Volume } from '../src/lib/volume'
import { get, change, isLocating, shownames } from '../src/stores/study'
import { gradeExam, openExam, storedExam, examKey, recordAttempt } from '../src/stores/drills'
import type { Mark } from '../src/lib/marks'
import { midpoint, voxelToWorld } from '../src/lib/space'

afterEach(() => vi.unstubAllGlobals())
const data = (dataset: string) => {
  const d = datasets.find((item) => item.id === dataset)!
  const m: Manifest = JSON.parse(readFileSync('public/' + d.manifest, 'utf8'))
  const labels = gunzipSync(readFileSync('public/' + m.labels.url)).subarray(352)
  const v: Volume = {
    key: d.id,
    meta: m,
    labels,
    dims: m.dims,
    spacing: m.spacing,
    hu: d.modality === 'CT',
    modality: d.modality,
    quality: 'full',
    image: { ...m, values: new Int16Array(0) },
  }
  return { d, m, v }
}
const store = () => {
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    setItem: (k: string, v: string) => values.set(k, v),
    getItem: (k: string) => values.get(k),
  })
  return values
}

describe('Mask-based practice', () => {
  test('accepts all three names with accents, casing, punctuation or spacing normalized; no substring matches', () => {
    for (const s of allStructures)
      for (const word of [s.vi, s.en, s.latin]) {
        expect(acceptsGuess(s, '  ' + word.toUpperCase() + '  ')).toBe(true)
        expect(acceptsGuess(s, '')).toBe(false)
      }
    const a = allStructures.find((s) => s.dataset === 'thorax' && s.id === 31)!
    expect(acceptsGuess(a, 'tAm that  TRAI')).toBe(true)
    expect(acceptsGuess(a, 'tâm thất')).toBe(false)
    expect(acceptsGuess(a, 'tâm thất phải')).toBe(false)
  })
  test('the 30 visual samples are fixed to real non-empty objects', () => {
    const { d, m, v } = data('thorax')
    expect(d.visualSamples).toEqual([...Array.from({ length: 24 }, (_, i) => i + 1), 31, 32, 33, 34, 35, 69])
    for (const id of d.visualSamples!) {
      const pt = m.objects.find((o) => o.id === id)!.point
      expect(labelAt(v, voxelToWorld(pt, v))).toBe(id)
    }
  })
  for (const region of datasets) {
    test(region.id + ': start on a slice that really contains the target, no pointer at its centre', () => {
      const { d, m, v } = data(region.id),
        axis = d.initialAxis ?? 'axial'
      const along = axis === 'sagittal' ? 0 : axis === 'coronal' ? 1 : 2
      for (const o of m.objects) {
        const pt = neutralPoint(v, o.id, axis),
          actual = voxelToWorld(o.point, v)
        expect(labelAt(v, actual)).toBe(o.id)
        for (let i = 0; i < 3; i++) expect(pt[i]).toBeCloseTo(i === along ? actual[i] : midpoint(v)[i])
      }
    })
  }
  test('mixed exams are balanced, random draws without replacement, small banks are not padded', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 12; i++) {
      const e = newExam(questions, 100)
      expect(e.until).toBe(300100)
      expect(validExam(e)).toBe(true)
      expect(new Set(e.ids).size).toBe(10)
      const share = e.ids.length / datasets.length
      for (const d of datasets) {
        const count = e.ids.filter((id) => quizById(id)?.dataset === d.id).length
        expect(count).toBeGreaterThanOrEqual(Math.floor(share))
        expect(count).toBeLessThanOrEqual(Math.ceil(share))
      }
      seen.add(e.ids.join(':'))
    }
    expect(seen.size).toBeGreaterThan(1)
    const small = newExam(
      questions.filter((q) => q.dataset === 'head').slice(0, 4),
      5,
    )
    expect(small.ids).toHaveLength(4)
    expect(small.until).toBe(120005)
  })
  test('grade one correct, a background pick and a timeout exactly once, preserving due dates', () => {
    const e = newExam(questions, 10, 3)
    const a = advanceExam(e, {}, 200, quizById(e.ids[0])!.answer)
    const b = advanceExam(a.exam, a.review, 400, 0)
    const c = advanceExam(b.exam, b.review, e.until, quizById(e.ids[2])!.answer)
    expect(examResults(c.exam).map((r) => r.hit)).toEqual([true, false, false])
    expect(c.exam.picks.slice(-2)).toEqual([0, -1])
    expect(c.review[e.ids[0]].due).toBe(86400200)
    expect(c.review[e.ids[1]].due).toBe(600400)
    expect(c.review[e.ids[2]].due).toBe(e.until + 600000)
    expect(deck(questions, c.review, c.review[e.ids[2]].due, true).map((q) => q.id)).toEqual(e.ids.slice(1))
    expect(advanceExam(c.exam, c.review, e.until + 5000, 1)).toEqual(c)
    expect(validExam(c.exam)).toBe(true)
  })
  test('invalid partial results or stale question IDs cannot be resumed', () => {
    const e = newExam(questions, 500)
    for (const invalid of [
      { ids: [] },
      { ids: ['unknown'] },
      { ids: [e.ids[0], e.ids[0]] },
      { until: Infinity },
      { ended: 600 },
      { picks: [-4] },
      { picks: Array(10).fill(0) },
      { inspect: e.ids[0] },
    ]) {
      expect(validExam({ ...e, ...invalid })).toBe(false)
    }
    const saved = store()
    saved.set('anato.v1.' + examKey, 'bad json')
    expect(storedExam()).toBeUndefined()
  })
  test('a submitted point scores its native voxel; saving a mixed exam never stores an image or text', () => {
    const saved = store()
    const { d, m, v } = data('thorax')
    const first = questions.find((q) => q.dataset === d.id && q.answer === 31)!
    const second = questions.find((q) => q.dataset === 'brain' && q.answer === first.answer)!
    const pt = m.objects.find((o) => o.id === 31)!.point
    const e = { ids: [first.id, second.id], picks: [], until: 10000 }
    get().chooseDataset(d)
    change({
      mode: 'quiz',
      volume: v,
      marks: [{ kind: 'note', key: 'private', a: [1, 2, 3], b: [4, 5, 6], text: 'private' }],
    })
    openExam(e)
    expect(isLocating(get())).toBe(true)
    expect(shownames(get())).toBe(false)
    gradeExam(first.id, false, 200)
    expect(storedExam()?.picks).toHaveLength(0)
    change({ quizPin: voxelToWorld(pt, v) })
    gradeExam(first.id, false, 300)
    expect(storedExam()?.picks).toEqual([31])
    expect(get().dataset.id).toBe(second.dataset)
    expect(get().quizPin).toBeUndefined()
    expect(get().mode).toBe('quiz')
    expect(get().drill).toBe('exam')
    expect(get().volume).toBeUndefined()
    expect([...saved.keys()].sort()).toEqual(['anato.v1.' + examKey, 'anato.v1.review'])
    expect([...saved.values()].join('')).not.toMatch(/private|quizPin|voxel|\.nii|marks/)
    gradeExam(first.id, true, 600)
    expect(storedExam()?.picks).toHaveLength(1)
    expect(recordAttempt(first, false).entry).toMatchObject({ trials: 2, hits: 1, streak: 0 })
  })
})
describe('Manual measurements', () => {
  test('nearby calipers stay individually reachable at a corner and centrally without changing pixel widths', () => {
    for (const anchor of [0, 720, 1430])
      for (const width of [252, 486, 820]) {
        const lines: Widths = {
          A: { a: [anchor, anchor], b: [anchor + 4, anchor] },
          B: { a: [anchor, anchor], b: [anchor + 8, anchor] },
        }
        const handles = handlePositions(lines, [1440, 1440], [width, width])
        const used: number[][] = []
        for (const kind of ['A', 'B'] as const)
          for (const end of ['a', 'b'] as const) {
            const point = handles.get(kind + end) ?? lines[kind]![end]!
            const [x, y] = point.map((v) => (v * width) / 1440)
            expect(x >= 14 && x <= width - 14 && y >= 14 && y <= width - 14).toBe(true)
            expect(used.every(([a, b]) => Math.abs(x - a) > 28 || Math.abs(y - b) > 28)).toBe(true)
            used.push([x, y])
          }
        expect(chestRatio(lines)).toBe(0.5)
      }
  })
  test('CTR only uses horizontal widths in the same image, agnostic to direction and y', () => {
    const A = { a: [35, 20] as [number, number], b: [80, 30] as [number, number] }
    expect(widthOf(A)).toBe(45)
    expect(chestRatio({ A })).toBeUndefined()
    expect(chestRatio({ A, B: { a: [3, 5], b: [3, 80] } })).toBeUndefined()
    expect(chestRatio({ A, B: { a: [120, 40], b: [20, 100] } })).toBe(0.45)
    expect(insideFilm([2.23, -7], [10, 20])).toEqual([2, 0])
    expect(insideFilm([600, 20], [10, 20])).toEqual([9, 19])
  })
  test('the side readout only reuses a valid ruler from the nominated plane and scan', () => {
    const { d, v } = data('thorax')
    const g = guidesFor(d.id).find((row) => row.id === 'mpa')!
    const cut = d.planes!.find((p) => p.id === g.plane)!
    const p = voxelToWorld(cut.point, v)
    const mark: Mark = { kind: 'measure', key: 'thorax:axial:0:0:131', a: p, b: [p[0] + 15, p[1] + 20, p[2]] }
    const marks = [mark, { ...mark, kind: 'note' as const }, { ...mark, b: p }]
    expect(measurementAt(v, d.id, p, 'axial', [0, 0], cut, marks).mm).toBe(25)
    expect(measurementAt(v, 'other', p, 'axial', [0, 0], cut, marks).mm).toBeUndefined()
    expect(measurementAt(v, d.id, p, 'axial', [20, 0], cut, marks).atTarget).toBe(false)
    expect(measurementAt(v, d.id, [p[0], p[1], p[2] + 1.5], 'axial', [0, 0], cut, marks).atTarget).toBe(false)
    expect(guidesFor(primary.id).every((row) => row.referenceId.length > 1)).toBe(true)
    expect(guidesFor('local')).toEqual([])
  })
})
