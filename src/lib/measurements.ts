import measures from '../data/measurements.json'
import { clamp, plane, voxelToWorld, type Grid, type Axis, type V, type Angles } from './space'
import type { StandardPlane } from './catalog'
import { distance, type Mark } from './marks'

export const guidesFor = (id: string) => measures.filter((m) => m.dataset === id)
export type Guide = (typeof measures)[number]
export type Point2 = [number, number]
export type Caliper = { a: Point2; b?: Point2 }
export type Widths = Partial<Record<'A' | 'B', Caliper>>

/** Absolute distances along the transverse axis of the same photograph.
 * No imported CT spacing, assumed PA pixel scale, or diagonal distances. */
export function widthOf(line?: Caliper) {
  return line?.b ? Math.abs(line.b[0] - line.a[0]) : 0
}
export function chestRatio(lines: Widths) {
  const heart = widthOf(lines.A),
    chest = widthOf(lines.B)
  return heart > 0 && chest > 0 ? heart / chest : undefined
}
export const insideFilm = (p: Point2, size: Point2): Point2 => [
  clamp(Math.round(p[0]), 0, size[0] - 1),
  clamp(Math.round(p[1]), 0, size[1] - 1),
]

/** Separate the four 28px controls even if the user places two endpoints
 * together. The original image points are immutable; only hit targets move.
 * All constraints are solved in CSS pixels, then converted to image units. */
export function handlePositions(lines: Widths, [w, h]: Point2, [vw, vh]: Point2) {
  const result = new Map<string, Point2>()
  if (!w || !h || vw < 64 || vh < 64) return result
  const occupied: Point2[] = []
  for (const k of ['A', 'B'] as const)
    for (const end of ['a', 'b'] as const) {
      const p = lines[k]?.[end]
      if (!p) continue
      const x = (p[0] * vw) / w,
        y = (p[1] * vh) / h
      const candidates = (n: number, limit: number, axis: 0 | 1) =>
        [
          clamp(n, 15, limit - 15),
          15,
          limit - 15,
          ...occupied.flatMap((a) => [a[axis] - 30, a[axis] + 30]),
        ].filter((i) => i >= 15 && i <= limit - 15)
      let best = Infinity,
        point: Point2 | undefined
      for (const left of candidates(x, vw, 0))
        for (const top of candidates(y, vh, 1)) {
          if (occupied.some(([a, b]) => Math.abs(left - a) < 29 && Math.abs(top - b) < 29)) continue
          const distance = (left - x) ** 2 + (top - y) ** 2
          if (distance < best) {
            best = distance
            point = [left, top]
          }
        }
      if (point) {
        occupied.push(point)
        if (best > 0.001) result.set(k + end, [(point[0] * w) / vw, (point[1] * h) / vh])
      }
    }
  return result
}

/** A ruler is not a vessel detector. Report only a learner's segment length
 * on the indicated section; other marks remain available in the marks list. */
export function measurementAt(
  grid: Grid,
  key: string,
  point: V,
  axis: Axis,
  tilt: Angles,
  target: StandardPlane,
  marks: Mark[],
) {
  const b = plane(grid, point, axis, tilt)
  const atTarget =
    axis === target.axis &&
    target.tilt.every((x, i) => tilt[i] === x) &&
    b.index === plane(grid, voxelToWorld(target.point, grid), target.axis, target.tilt).index
  if (!atTarget) return { atTarget }
  const sliceKey = [key, axis, ...tilt, b.index].join(':')
  const line = marks
    .slice()
    .reverse()
    .find((m) => m.key === sliceKey && m.kind === 'measure' && distance(m.a, m.b) > 0)
  return { atTarget, mm: line ? distance(line.a, line.b) : undefined }
}
