import type { Dataset } from './catalog'
import { includesLabel, type Radiograph } from './projection'
import { schedule, shuffle, type Review } from './learning'

/** No projectionViews means a legacy atlas. A configured atlas must opt
 * in to individual labels at each angle, including non-standard angles. */
export type FilmView = { angle: number; labels: number[]; practice: number[] }
export function filmViews(d: Dataset) {
  return (d as Dataset & { projectionViews?: FilmView[] }).projectionViews
}
export function filmView(d: Dataset, angle: number): FilmView | undefined {
  const views = filmViews(d)
  if (!views) return undefined
  return views.find((v) => v.angle === angle) ?? { angle, labels: [], practice: [] }
}

// Coordinates are fractions of the detector extent, not 3D coordinates.
export type DetectorPoint = [number, number]
export type RayPick = { at: DetectorPoint; ids: number[] }
export type FilmMark = { at: DetectorPoint; from?: DetectorPoint; text: string }
export function inDetector(p?: number[]): p is DetectorPoint {
  return Array.isArray(p) && p.length === 2 && p.every((x) => Number.isFinite(x) && x >= 0 && x < 1)
}
export function readFilmMarks(raw: unknown): FilmMark[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(
      (m) =>
        m &&
        inDetector(m.at) &&
        (m.from == null || inDetector(m.from)) &&
        typeof m.text === 'string' &&
        m.text.length <= 72,
    )
    .slice(-100)
}
export function readRay(plate: Radiograph, view: FilmView, at: DetectorPoint): RayPick | undefined {
  if (!inDetector(at) || plate.g.angle !== view.angle) return
  const { width, height } = plate.g
  const index = Math.floor(at[1] * height) * width + Math.floor(at[0] * width)
  return { at, ids: view.labels.filter((id) => includesLabel(plate, index, id)) }
}
export function filmQueue(view: FilmView, review: Review, now: number, kind: 'ask' | 'exam' | 'missed') {
  const pool = shuffle(view.practice.filter((id) => view.labels.includes(id)))
  if (kind === 'missed') return pool.filter((id) => review[id]?.streak === 0)
  if (kind === 'exam') return pool.slice(0, 10)
  const due = pool.filter((id) => review[id]?.due <= now).sort((a, b) => review[a].due - review[b].due)
  const fresh = pool.filter((id) => !review[id])
  return due.length || fresh.length ? [...due, ...fresh] : pool
}

export type FilmRun = { targets: number[]; hits: boolean[]; until?: number }
/** A hit means that the requested mask intersects the beam. Overlaps
 * are valid. The first mask on a ray is never treated as ground truth. */
export function scoreRay(run: FilmRun, review: Review, now: number, pin?: RayPick) {
  const hits = run.hits.slice()
  const next = { ...review }
  const expired = run.until !== undefined && now >= run.until
  if (expired || pin) {
    const limit = expired ? run.targets.length : Math.min(hits.length + 1, run.targets.length)
    while (hits.length < limit) {
      const id = run.targets[hits.length]
      const hit = !expired && !!pin?.ids.includes(id)
      next[id] = schedule(next[id], hit, now)
      hits.push(hit)
    }
  }
  return { run: { ...run, hits }, review: next }
}
