import { describe, expect, it } from 'vitest'
import {
  axes,
  plane,
  project,
  unproject,
  voxelToWorld,
  worldToVoxel,
  direction,
  scale,
  linearIndex,
  slicePoint,
  limit,
  offsetPoint,
  dot,
  sub,
} from '../src/lib/space'
import type { V, Grid, Angles } from '../src/lib/space'
const grid: Grid = { dims: [237, 191, 211], spacing: [1.125, 1.5, 2.25] }
const ijk: V = [167, 72, 68],
  point = voxelToWorld(ijk, grid)
const near = (p: V, q: V) => p.forEach((x, k) => expect(x).toBeCloseTo(q[k], 6))
it('preserves RAS centres on anisotropic grids', () => {
  near(worldToVoxel(point, grid), ijk)
  expect(linearIndex(point, grid)).toBe(167 + 237 * (72 + 191 * 68))
})
for (const [i, axis] of axes.entries())
  describe(axis, () => {
    const base = plane(grid, point, axis)
    it('respects radiological left, right, top, bottom', () => {
      expect(
        [
          direction(scale(base.u, -1)),
          direction(base.u),
          direction(scale(base.v, -1)),
          direction(base.v),
        ].join(''),
      ).toBe(['RLAP', 'RLSI', 'APSI'][i])
      expect(base.index).toBe(ijk[2 - i])
    })
    it('clamps both at the first and last slice without wrapping', () => {
      for (const k of [-5, 0, 20, 400]) {
        const p = slicePoint(point, base, k),
          q = worldToVoxel(p, grid)
        expect(q[2 - i]).toBeCloseTo(Math.min(base.count - 1, Math.max(0, k)))
        expect(plane(grid, p, axis).index).toEqual(Math.round(q[2 - i]))
      }
    })
    for (const tilt of [
      [0, 0],
      [28, -39],
    ] as Angles[])
      it('roundtrips click through a rotated or mirrored image at ' + tilt, () => {
        for (let r = 0; r < 4; r++)
          for (const f of [true, false]) {
            const b = plane(grid, point, axis, tilt, r, f)
            near(unproject(...project(point, b), b), point)
            expect(dot(b.u, b.v)).toBeCloseTo(0)
            for (const t of [-1, -0.5, 0, 0.3, 1]) {
              const p = offsetPoint(point, b, t * b.extent)
              near(p, limit(p, grid))
              expect(dot(sub(p, b.mid), b.n)).toBeCloseTo(t * b.extent, 5)
            }
          }
      })
  })
