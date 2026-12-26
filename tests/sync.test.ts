import { it, expect, beforeEach } from 'vitest'
import { get, change, step } from '../src/stores/study'
import { toWorld, toScreen, frame } from '../src/lib/reslice'
import { axes, plane, worldToVoxel, dot, sub } from '../src/lib/space'
import type { V } from '../src/lib/space'
import type { Volume } from '../src/lib/volume'
import { labelAt } from '../src/lib/volume'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import manifest from '../public/volumes/thorax/manifest.json'
const v = {
  ...manifest,
  labels: new Uint8Array(gunzipSync(readFileSync('public/' + manifest.labels.url)).subarray(352)),
  meta: manifest,
} as unknown as Volume
beforeEach(() => {
  change({ volume: v })
  get().reset()
})
it('the initial CT voxel is aorta and the handle starts on slice 115', () => {
  expect(labelAt(v, get().point)).toBe(8)
  expect(plane(v, get().point, 'axial').index).toBe(114)
})
it('drag, scroll and crosshairs in all three MPR views share one patient point', () => {
  step(-1)
  step(10, 'sagittal')
  step(-2, 'coronal')
  expect(worldToVoxel(get().point, v).map(Math.round)).toEqual([125, 110, 113])
  for (const axis of axes) {
    change({ zoom: 1.35, pan: [36, 17], quarter: 3, flip: true })
    const f = frame(v, axis, 415, 380, get())
    toWorld(toScreen(get().point, f), f).forEach((x, i) => expect(x).toBeCloseTo(get().point[i]))
  }
})
it('all tree targets hit the same voxel on the CT and 3D planes', () => {
  for (const s of get().items) {
    get().focus(s.id)
    const { point } = get()
    for (const a of axes) {
      const f = frame(v, a, 422, 399, get())
      const p = toWorld(toScreen(point, f), f)
      expect(labelAt(v, p)).toBe(s.id)
      expect(dot(f.b.n, sub(point, f.b.center))).toBeCloseTo(0)
    }
  }
})
it('clicking a voxel updates the selection without quantizing the 3D point', () => {
  const p = manifest.objects[3].point.map((k) => 1.5 * k + 0.22) as V
  get().move(p, true)
  expect(get().selected).toBe(4)
  expect(get().point).toEqual(p)
})
it('oblique scrolling preserves a single in-bounds point at both extremes', () => {
  change({ tilt: [19, 42] })
  step(1000)
  let b = plane(v, get().point, get().axis, get().tilt)
  expect(b.index).toBe(b.count - 1)
  step(-1000)
  b = plane(v, get().point, get().axis, get().tilt)
  expect(b.index).toBe(0)
})
