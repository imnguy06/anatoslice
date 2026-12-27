import { expect, it } from 'vitest'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import manifest from '../public/volumes/thorax/manifest.json'
import qa from '../docs/qa/thorax.json'
import { linearIndex, plane, project, voxelToWorld } from '../src/lib/space'
import type { Grid, V } from '../src/lib/space'
const grid = manifest as unknown as Grid
const unpack = (file: { url: string }) => gunzipSync(readFileSync('public/' + file.url))
const labels = unpack(manifest.labels)
it('all mesh IDs are present at the indicated anchor, after compression', () => {
  expect(manifest.objects).toHaveLength(69)
  expect(qa.sha256).toEqual(manifest.model.sha256)
  expect(qa.p95mm).toBeLessThan(0.9)
  expect(qa.maxMm).toBeLessThan(1.5)
  for (const item of manifest.objects) {
    const p = voxelToWorld(item.point as V, grid)
    expect(labels[352 + linearIndex(p, grid)]).toBe(item.id)
  }
})
it('right lung and right-sided bones are on screen left', () => {
  for (const [r, l] of [
    [1, 4],
    [3, 5],
    [24, 25],
    [27, 28],
    [29, 30],
  ]) {
    const x = (n: number) =>
      project(voxelToWorld(manifest.objects[n - 1].point as V, grid), plane(grid, [0, 0, 0], 'axial'))[0]
    expect(x(r)).toBeLessThan(x(l))
  }
})
it('full CT, labels and preview share one physical extent and no header text', () => {
  const full = unpack(manifest.ct),
    preview = unpack(manifest.preview)
  for (const a of [full, labels, preview]) {
    expect(a.readInt32LE(0)).toBe(348)
    expect(a.readFloatLE(108)).toBe(352)
    expect(a.subarray(148, 228).every((x) => x === 0)).toBe(true)
    for (let k = 0; k < 3; k++) {
      const step = a.readFloatLE(280 + k * 20)
      expect(step).toBeGreaterThan(0)
      expect((a.readUint16LE(42 + k * 2) - 1) * step).toBe((grid.dims[k] - 1) * grid.spacing[k])
    }
  }
  const sm: Grid = { dims: grid.dims.map((d) => (d + 1) / 2) as V, spacing: [3, 3, 3] }
  for (const p of [
    [0, 0, 0],
    [78, 96, 111],
    [354, 285, 315],
  ] as V[]) {
    expect(full.readInt16LE(352 + 2 * linearIndex(p, grid))).toEqual(
      preview.readInt16LE(352 + 2 * linearIndex(p, sm)),
    )
  }
})
it('matches digests, no substituted CT or model', () => {
  for (const f of [manifest.ct, manifest.preview, manifest.labels, manifest.model]) {
    const data = readFileSync('public/' + f.url)
    expect(createHash('sha256').update(data).digest('hex')).toBe(f.sha256)
  }
})
