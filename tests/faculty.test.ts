import { afterEach, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { allStructures, presets, structuresFor } from '../src/lib/catalog'
import type { Manifest } from '../src/lib/catalog'
import { cases, checklist, questions, saveStored } from '../src/lib/learning'
import { labelAt } from '../src/lib/volume'
import type { Volume } from '../src/lib/volume'
import { plane, voxelToWorld } from '../src/lib/space'
import { byId } from '../src/lib/references'
import {
  entries,
  sections,
  entryByKey,
  entryFromHash,
  blank,
  maxComment,
  facultyPrefix,
  feedbackFile,
  nextPending,
  readFeedback,
  readAllFeedback,
  reviewChoices,
  sourceLinks,
  totals,
} from '../src/lib/faculty'
import type { NotesByKey } from '../src/lib/faculty'
import { get, change, useStudy } from '../src/stores/study'
import { placeReviewAnchor, visitReview, writeFeedback } from '../src/stores/faculty'
import imaging from '../src/data/imaging.json'

const base = useStudy.getState()
afterEach(() => {
  vi.unstubAllGlobals()
  useStudy.setState(base, true)
})

function storage() {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  })
  return data
}

it('indexes each source-backed lesson, step, key, atlas structure and note once, in worksheet order', () => {
  const expected = [
    ...allStructures.map((s) => 'structure/' + s.dataset + '/' + s.id),
    ...questions.map((q) => 'quiz/' + q.id),
    ...cases.map((c) => 'case/' + c.id),
    ...checklist.map((s) => 'step/' + s.dataset + '/' + s.id),
    ...presets.map((p) => 'preset/' + p.id),
    ...imaging.map((n) => 'note/' + n.id),
  ]
  expect(entries.map((e) => e.key).sort()).toEqual(expected.sort())
  expect(new Set(expected).size).toBe(entries.length)
  expect(sections.flatMap((s) => s.list)).toEqual(entries)
  for (const s of sections) expect(entries[s.start]).toBe(s.list[0])
  for (const e of entries) {
    expect(entryByKey(e.key)).toBe(e)
    expect(entryFromHash('#review/' + e.key)).toBe(e)
    expect(e.title.vi && e.title.en).toBeTruthy()
    expect(e.referenceId.length).toBeGreaterThan(0)
    for (const id of e.referenceId) expect(byId(id).status).toBe('verified')
    const links = sourceLinks(e)
    expect(links.match(/\]\(https:\/\//g)).toHaveLength(e.referenceId.length)
    expect(links).not.toContain('undefined')
    if (e.item?.page && e.referenceId.includes('yhn'))
      expect(links).toContain('page' + (e.item.page + 4) + '.html')
    if (e.item?.ta) expect(links).toContain('ID ' + e.item.ta + ']')
  }
})

it('accepts only known review fragments, never arbitrary paths, parameters or names', () => {
  expect(entryFromHash('#review')).toBe(entries[0])
  expect(entryFromHash('#review/')).toBe(entries[0])
  for (const hash of [
    '#',
    '#other',
    '#reviewx',
    '#review/structure/brain/999',
    '#review/__proto__',
    '#review/case/not-listed',
    '#review/../',
    'https://example.org/',
    '#review/quiz/brain-9?name=other',
    '#review/structure%2Fbrain%2F1',
    '#review/case/renal/',
  ])
    expect(entryFromHash(hash)).toBeUndefined()
})

it('provides the same four quiz alternatives without changing the student deck', () => {
  for (const e of entries) {
    if (!e.question) continue
    const original = [...e.question.choices]
    const choices = reviewChoices(e.question)
    expect(new Set(choices)).toEqual(new Set(original))
    expect(choices).toHaveLength(4)
    expect(choices).toContain(e.anchor)
    expect(e.question.choices).toEqual(original)
    expect(e.item?.id).toBe(e.question.answer)
    expect(choices.every((id) => structuresFor(e.dataset.id).some((s) => s.id === id))).toBe(true)
  }
})

// Load the actual binary labels, not a list of expected names. Image samples
// are not needed by the anchor action; the MRI pair still needs both windows.
const volumes = new Map<string, Volume>()
function fixture(file: string) {
  const cached = volumes.get(file)
  if (cached) return cached
  const m: Manifest = JSON.parse(readFileSync('public/' + file, 'utf8'))
  const v: Volume = {
    dims: m.dims,
    spacing: m.spacing,
    meta: m,
    key: m.id,
    quality: 'full',
    labels: gunzipSync(readFileSync('public/' + m.labels.url)).subarray(352),
    hu: !m.sequences,
    modality: m.sequences ? 'MRI T1' : 'CT',
    image: { dims: m.dims, spacing: m.spacing, values: new Int16Array(0) },
  }
  if (m.sequences) {
    const { T1, T2 } = m.sequences
    v.window = { ww: T1.width, wl: T1.level, presetId: 'T1' }
    v.partner = { ...v, modality: 'MRI T2', window: { ww: T2.width, wl: T2.level, presetId: 'T2' } }
  }
  volumes.set(file, v)
  return v
}
it('locates every review target in its own RAS label field with the correct axis, contrast and projection', () => {
  for (const e of entries) {
    const v = fixture(e.lesson?.manifest ?? e.dataset.manifest)
    const o = v.meta!.objects.find((o) => o.id === e.anchor)!
    get().chooseDataset(e.dataset)
    change({
      volume: v,
      ready: true,
      reviewKey: e.key,
      reviewPending: true,
      hidden: [e.anchor],
      tilt: [-11, 20],
      labels: false,
      quarter: 1,
      flip: true,
      invert: true,
      ...(e.lesson ? { caseId: e.lesson.id, caseReady: true, mode: 'cases' } : {}),
    })
    placeReviewAnchor()
    const s = get()
    expect(s.reviewPending).toBe(false)
    expect(s.selected, e.key).toBe(e.anchor)
    expect(s.point).toEqual(voxelToWorld(o.point, v))
    expect(labelAt(v, s.point), e.key).toBe(e.anchor)
    expect(s.hidden).not.toContain(e.anchor)
    expect(s.labels && !s.flip && !s.quarter && !s.invert).toBe(true)
    expect(s.axis).toBe(e.axis ?? 'axial')
    const f = plane(v, s.point, s.axis, s.tilt)
    expect(f.index).toBe(o.point[{ axial: 2, coronal: 1, sagittal: 0 }[s.axis]])
    expect(s.layout).toBe(e.projection !== undefined ? 'projection' : e.compare ? 'compare' : 'pair')
    if (e.projection !== undefined) expect(s.projectionAngle).toBe(e.projection)
    if (e.window) expect(s.presetId).toBe(e.window)
    if (e.lesson) {
      expect(s.answered && s.caseReady).toBe(true)
      expect(s.presetId).toBe(e.lesson.preset ?? 'mediastinum')
    }
  }
})

it('never targets a preview, another dataset or a private scan', () => {
  const e = entryByKey('structure/brain/9')!
  const v = fixture(e.dataset.manifest)
  const replaceState = vi.fn()
  vi.stubGlobal('history', { replaceState })
  vi.stubGlobal('location', { hash: '' })
  change({ volume: v, ready: true, reviewKey: e.key, reviewPending: true })
  placeReviewAnchor()
  expect(get().reviewPending).toBe(true)
  change({ dataset: e.dataset, volume: { ...v, quality: 'low' } })
  placeReviewAnchor()
  expect(get().reviewPending).toBe(true)
  change({ volume: v, isLocal: true, facultyNotes: {} })
  visitReview(entries[1])
  placeReviewAnchor()
  writeFeedback({ comment: 'not allowed' })
  expect(get().facultyNotes).toEqual({})
  expect(get().reviewPending).toBe(true)
  expect(replaceState).not.toHaveBeenCalled()
})

it('stores each decision separately from quiz, checklist and private files, and handles a full quota', () => {
  const data = storage()
  saveStored('review', { quiz: 'untouched' })
  saveStored('steps-thorax', ['lungs'])
  const key = entries[0].key
  change({ facultyNotes: readAllFeedback(), reviewKey: key })
  writeFeedback({ status: 'revise' })
  writeFeedback({ comment: 'Kiểm tra lại trang in' })
  const value = { status: 'revise', comment: 'Kiểm tra lại trang in' }
  expect(readFeedback(key)).toEqual(value)
  expect(readAllFeedback()[entries[1].key]).toEqual(blank)
  expect(JSON.parse(data.get('anato.v1.review')!)).toEqual({ quiz: 'untouched' })
  expect(JSON.parse(data.get('anato.v1.steps-thorax')!)).toEqual(['lungs'])
  expect(data.size).toBe(3)
  vi.stubGlobal('localStorage', {
    setItem: () => {
      throw Error('Full')
    },
  })
  writeFeedback({ status: 'approved' })
  expect(get().facultyNotes![key].status).toBe('approved')
  expect(get().unsavedReviews).toEqual([key])
  storage()
  writeFeedback({ comment: 'x'.repeat(maxComment + 3) })
  expect(get().unsavedReviews).toEqual([])
  expect(readFeedback(key).comment.length).toBe(maxComment)
})

it('ignores damaged feedback instead of counting it as a verdict', () => {
  const data = storage(),
    key = entries[1].key
  for (const raw of [
    '{',
    'null',
    '1',
    '[]',
    '{}',
    '{"status":"toString","comment":""}',
    '{"status":["approved"],"comment":""}',
    '{"status":"approved","comment":3}',
  ]) {
    data.set('anato.v1.' + facultyPrefix + key, raw)
    expect(readFeedback(key)).toEqual(blank)
  }
})

it('finds the next pending item with wraparound and stops when all have decisions', () => {
  const notes: NotesByKey = {}
  expect(nextPending(notes)).toBe(entries[0])
  for (const e of entries) notes[e.key] = { status: 'approved', comment: '' }
  expect(nextPending(notes)).toBeUndefined()
  notes[entries[2].key] = blank
  notes[entries[3].key] = { status: 'revise', comment: 'x' }
  expect(nextPending(notes, 20)).toBe(entries[2])
  expect(totals(notes)).toEqual({ pending: 1, approved: entries.length - 2, revise: 1 })
})

it('exports both languages and every deep link without rendering pasted HTML, images or headings', () => {
  const root = 'https://imnguy06.github.io/anatoslice/'
  const notes: NotesByKey = {
    [entries[0].key]: { status: 'revise', comment: 'Thử <img> ![x](https://example.org)\n# X\r- thêm &' },
  }
  const file = feedbackFile(notes, root, 'vi')
  expect(file.match(/#review\//g)).toHaveLength(entries.length)
  expect(file).toContain(root + '#review/structure/brain/9')
  expect(file).toContain('Cần sửa: 1')
  expect(file).toContain('Thử &lt;img&gt;')
  expect(file).toContain('&amp;')
  expect(file).not.toMatch(/<img>|!\[x\]|\n# X|\r-/)
  expect(feedbackFile(notes, root, 'en')).toContain('Revise: 1')
})
