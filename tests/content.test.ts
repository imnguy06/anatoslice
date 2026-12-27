import { it, expect } from 'vitest'
import { gunzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { questions, cases, schedule, deck, checklist } from '../src/lib/learning'
import { byId, refs, bibtex, ris, filterRefs } from '../src/lib/references'
import { relative } from '../src/lib/space'
import type { V } from '../src/lib/space'
import { allStructures } from '../src/lib/catalog'

it('covers all atlas questions with unique choices and cited explanations', () => {
  const pool = questions.filter((x) => x.dataset === 'thorax')
  expect(pool).toHaveLength(69)
  expect(questions).toHaveLength(allStructures.length)
  expect(new Set(questions.map((q) => q.dataset + ':' + q.answer)).size).toBe(questions.length)
  expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
  for (const x of questions) {
    const answer = allStructures.find((i) => i.id === x.answer && i.dataset === x.dataset)!
    expect(answer.description.en.length).toBeGreaterThan(8)
    expect(answer.description.vi.length).toBeGreaterThan(8)
    expect(x.choices).toContain(x.answer)
    expect(new Set(x.choices).size).toBe(4)
    expect(x.referenceId.every((id) => byId(id).status === 'verified')).toBe(true)
  }
})
it('each structure has a glossary entry, image attribution, question and explicit locator', () => {
  for (const s of allStructures) {
    expect(s.ta).toBeGreaterThan(0)
    expect(s.part).toBeGreaterThanOrEqual(2)
    expect(s.referenceId).toContain('ta2')
    expect(s.referenceId.some((id) => byId(id).type === 'dataset')).toBe(true)
    if (s.referenceId.includes('yhn')) expect(s.page).toBeGreaterThan(0)
    expect(questions.find((q) => q.dataset === s.dataset && q.answer === s.id)?.referenceId).toEqual(
      s.referenceId,
    )
  }
  for (const i of checklist) {
    expect(i.section.length).toBeGreaterThan(2)
    expect(i.referenceId.every((id) => byId(id)?.status === 'verified')).toBe(true)
  }
})
it('schedules incorrect answers after 10 min and lengthens subsequent intervals', () => {
  const wrong = schedule(undefined, false, 0)
  const first = schedule(wrong, true, wrong.due)
  const second = schedule(first, true, first.due)
  expect(wrong.due).toBe(600000)
  expect(first.due - wrong.due).toBe(86400000)
  expect(second.due - first.due).toBeGreaterThan(86400000)
  expect(second.hits).toBe(2)
  const failed = questions[13],
    review = { [failed.id]: wrong }
  expect(deck(questions, review, 5000)).not.toContain(failed)
  expect(deck(questions, review, 610000)[0]).toBe(failed)
  expect(deck(questions, review, 5000, true)).toEqual([failed])
})
it('filters by system and exports real identifiers without guessing missing ones', () => {
  expect(filterRefs('fleischner', 'resp')[0].id).toBe('fleischner')
  expect(filterRefs('sundberg', 'bone')).toHaveLength(0)
  expect(bibtex(refs).match(/@\w+\{anato-/g)).toHaveLength(refs.length)
  expect(ris(refs).match(/^ER {2}- /gm)).toHaveLength(refs.length)
  expect(bibtex([byId('yhn')])).not.toContain('doi =')
  expect(ris([byId('ts-paper')])).toContain('AN  - 37795137')
})
for (const c of cases)
  it(c.id + ' uses a real positive mask and independent matched fraction, not registration', () => {
    const json = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
    const m = json('public/' + c.manifest),
      q = json('docs/qa/' + c.id + '.json')
    expect(m.model.sha256).toBe(q.sha256)
    expect(q.maxMm).toBeLessThan(1.5)
    const [x, y, z] = m.objects.find((r: { id: number }) => r.id === c.lesion).point
    const labels = gunzipSync(readFileSync('public/' + m.labels.url))
    expect(labels[352 + x + m.dims[0] * (y + m.dims[1] * z)]).toBe(c.lesion)
    const atlas = json('public/volumes/' + c.dataset + '/manifest.json'),
      point: V = [117, 117, 78]
    expect(atlas.study).not.toBe(m.study)
    expect(c.study).toBe(m.study)
    expect(byId(c.referenceId[2]).level).toBe('case')
    expect(byId(c.controlRef ?? c.referenceId[3]).type).toBe('dataset')
    relative(relative(point, m, atlas), atlas, m).forEach((u, i) => expect(u).toBeCloseTo(point[i]))
  })
it('fails the reference gate for missing evidence, forged identifiers, repeats and orphan records', () => {
  const dir = mkdtempSync(join(tmpdir(), 'anatoslice-refs-'))
  try {
    cpSync('src/data', join(dir, 'src/data'), { recursive: true })
    symlinkSync(resolve('public'), join(dir, 'public'), 'dir')
    function check() {
      execFileSync(process.execPath, [resolve('scripts/check-refs.mjs')], { cwd: dir, stdio: 'pipe' })
    }
    expect(check).not.toThrow()
    const path = join(dir, 'src/data/references.json')
    const mutate = (arr: unknown[]) => writeFileSync(path, JSON.stringify(arr))
    mutate(refs.concat(refs[0]))
    expect(check).toThrow(/duplicate/)
    mutate([...refs, { ...refs[0], id: 'unused' }])
    expect(check).toThrow(/orphan/)
    mutate(refs.map((r, i) => (i === 1 ? { ...r, pmid: '99999999' } : r)))
    expect(check).toThrow(/PMID/)
    mutate(refs.map((r, i) => (i === 1 ? { ...r, doi: '10.1234/not-the-article' } : r)))
    expect(check).toThrow(/DOI/)
    mutate(refs)
    for (const name of ['structures', 'checklist', 'measurements']) {
      const file = join(dir, 'src/data/' + name + '.json')
      const source = readFileSync(file, 'utf8')
      const items = JSON.parse(source)
      items[0].referenceId = []
      writeFileSync(file, JSON.stringify(items))
      expect(check).toThrow(/missing referenceId/)
      writeFileSync(file, source)
    }
    const config = join(dir, 'src/data/datasets/thorax.json')
    const source = readFileSync(config, 'utf8')
    const chest = JSON.parse(source)
    chest.planes[0].point = [0, 0, 0]
    chest.landmarks[0].referenceId = []
    writeFileSync(config, JSON.stringify(chest))
    expect(check).toThrow(/invalid anchor/)
    expect(check).toThrow(/missing referenceId/)
    writeFileSync(config, source)
    writeFileSync(
      join(dir, 'src/data/quiz.json'),
      JSON.stringify(questions.map((q, i) => (i === 0 ? { ...q, referenceId: [] } : q))),
    )
    expect(check).toThrow(/missing referenceId/)
  } finally {
    rmSync(dir, { force: true, recursive: true })
  }
}, 30000)
