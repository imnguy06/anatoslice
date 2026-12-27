import { fold, type Structure } from './catalog'
import { questions, shuffle, schedule, type Review, type Question } from './learning'
import { midpoint, plane, slicePoint, voxelToWorld, type Axis, type V } from './space'
import type { Volume } from './volume'

export type Drill = 'name' | 'locate' | 'self' | 'exam'
export type Exam = { ids: string[]; picks: number[]; until: number; ended?: number; inspect?: string }
export const quizById = (id: string) => questions.find((q) => q.id === id)

export function acceptsGuess(target: Structure, guess: string) {
  const clean = (s: string) =>
    fold(s)
      .replace(/[\s·,.:()/–-]+/g, ' ')
      .trim()
  const normalized = clean(guess)
  return normalized !== '' && [target.vi, target.en, target.latin].some((name) => clean(name) === normalized)
}
// Position the plane through the answer, not the crosshair. In-plane coordinates
// always start at the centre of the field rather than at the target's voxel.
export function neutralPoint(v: Volume, id: number, axis: Axis): V {
  const o = v.meta?.objects.find((x) => x.id === id)
  if (!o) throw Error('Missing mask anchor ' + id)
  const b = plane(v, voxelToWorld(o.point, v), axis)
  return slicePoint(midpoint(v), b, b.index)
}
export function examQueue(pool: Question[], limit = 10) {
  const cases = shuffle([...new Set(pool.map((q) => q.dataset))])
  const groups = cases.map((id) => shuffle(pool.filter((q) => q.dataset === id)))
  const out: string[][] = cases.map(() => [])
  const size = Math.min(limit, pool.length)
  // Balance cases, then group adjacent questions to avoid fetching a volume
  // twice on the same run. Randomize both case order and targets.
  for (let n = 0, i = 0; n < size; i = (i + 1) % groups.length) {
    const q = groups[i].pop()
    if (q) {
      out[i].push(q.id)
      n++
    }
  }
  return out.flat()
}
export function newExam(pool: Question[], now: number, limit = 10): Exam {
  const ids = examQueue(pool, limit)
  return { ids, picks: [], until: now + ids.length * 30000 }
}
export function validExam(e: Exam | undefined): e is Exam {
  return (
    !!e &&
    Number.isFinite(e.until) &&
    Array.isArray(e.ids) &&
    Array.isArray(e.picks) &&
    e.ids.length > 0 &&
    e.ids.length <= 10 &&
    e.picks.length <= e.ids.length &&
    e.ids.every((id) => !!quizById(id)) &&
    new Set(e.ids).size === e.ids.length &&
    e.picks.every((n) => Number.isInteger(n) && n >= -1 && n <= 255) &&
    (e.ended === undefined
      ? e.picks.length < e.ids.length
      : Number.isFinite(e.ended) && e.ended > 0 && e.picks.length === e.ids.length) &&
    (e.inspect === undefined || (!!e.ended && e.ids.includes(e.inspect)))
  )
}
export function examResults(e: Exam) {
  return e.ids.map((id, i) => {
    const question = quizById(id)!
    const picked = e.picks[i] ?? -1
    return { question, picked, hit: picked === question.answer }
  })
}
/** Grade once per item. Expired/unattempted items return to the same review
 * queue as failures; never give credit for a click outside the labelled voxels. */
export function advanceExam(e: Exam, review: Review, now: number, pick?: number) {
  if (e.ended) return { exam: e, review }
  const marks = e.picks.slice()
  if (now < e.until && pick !== undefined && marks.length < e.ids.length) marks.push(pick)
  if (now >= e.until || pick === undefined) while (marks.length < e.ids.length) marks.push(-1)
  const next = { ...review }
  for (let i = e.picks.length; i < marks.length; i++) {
    const q = quizById(e.ids[i])!
    next[q.id] = schedule(next[q.id], q.answer === marks[i], now)
  }
  return {
    exam: { ...e, picks: marks, ended: marks.length === e.ids.length ? now : undefined },
    review: next,
  }
}
