import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { datasets, defaultAlpha, structuresFor, type Manifest } from '../src/lib/catalog'
import { leaderPage, leaderAt, maskStyle, section, visibleMask } from '../src/lib/section'
import { frame, toWorld } from '../src/lib/reslice'
import { labelAt, type Volume } from '../src/lib/volume'
import { termIndex } from '../src/lib/terms'
import { navigateTo } from '../src/stores/section'
import { get, change } from '../src/stores/study'
import { plane, voxelToWorld, dot, sub } from '../src/lib/space'

// Read the exact masks served by Pages, not a hand-authored test outline.
for (const d of datasets) {
  const m: Manifest = JSON.parse(readFileSync('public/' + d.manifest, 'utf8'))
  const labels = gunzipSync(readFileSync('public/' + m.labels.url)).subarray(352)
  const v: Volume = {
    dims: m.dims,
    spacing: m.spacing,
    meta: m,
    labels,
    key: d.id,
    hu: d.modality === 'CT',
    quality: 'full',
    modality: d.modality,
    image: { ...m, values: new Int16Array(0) },
  }
  const items = structuresFor(d.id)
  const style = maskStyle(items, [], defaultAlpha(d), [], 'outline', 0.8, false)
  const point = voxelToWorld(d.initialPoint, v)
  test(d.id + ' | section navigation changes physical plane and clears conflicting filters', () => {
    get().chooseDataset(d)
    change({
      volume: v,
      ready: true,
      flip: true,
      quarter: 2,
      hidden: items.map((x) => x.id),
      exclude: ['bone', 'neural', 'vessel', 'solid', 'msk', 'other'],
    })
    for (const p of [...(d.planes ?? []), ...(d.landmarks ?? [])]) {
      expect(navigateTo(p)).toBe(true)
      const s = get()
      expect(s.selected).toBe(p.anchor)
      expect(labelAt(v, s.point)).toBe(p.anchor)
      expect(s.hidden).not.toContain(p.anchor)
      expect(s.flip).toBe(false)
      if ('tilt' in p) {
        expect(s.axis).toBe(p.axis)
        expect(s.tilt).toEqual(p.tilt)
      }
    }
  })
  test(d.id + ' | all axial members match raw NIfTI voxels and anchors lie inside the mask', () => {
    const [nx, ny, nz] = v.dims
    const union = new Set<number>()
    for (let z = 0; z < nz; z += Math.max(1, Math.floor(nz / 11))) {
      const b = plane(v, [0, 0, z * v.spacing[2]], 'axial')
      const actual = new Set(labels.subarray(nx * ny * z, nx * ny * (z + 1)))
      actual.delete(0)
      const cut = section(v, b)
      expect(cut.width).toBe(nx)
      expect(cut.height).toBe(ny)
      expect(new Set(cut.anchors.map((a) => a.id))).toEqual(actual)
      for (const a of cut.anchors) {
        expect(labelAt(v, a.point)).toBe(a.id)
        expect(dot(sub(a.point, b.center), b.n)).toBeCloseTo(0)
        union.add(a.id)
      }
    }
    for (const o of m.objects) {
      const b = plane(v, voxelToWorld(o.point, v), d.initialAxis ?? 'axial')
      const a = section(v, b).anchors.find((a) => a.id === o.id)
      expect(a).toBeDefined()
      expect(labelAt(v, a!.point)).toBe(o.id)
      union.add(o.id)
    }
    expect(union.size).toBe(items.length)
  })
  test(d.id + ' | named sections cut the nominated mask, not just its bounding box', () => {
    for (const p of d.planes ?? []) {
      const target = voxelToWorld(p.point, v)
      expect(labelAt(v, target), p.id).toBe(p.anchor)
      const cut = section(v, plane(v, target, p.axis, p.tilt))
      const ids = cut.anchors.map((a) => a.id)
      expect(ids, p.id).toContain(p.anchor)
      if (p.id === 'four-chamber') expect(ids).toEqual(expect.arrayContaining([31, 32, 33, 34, 7]))
      for (const a of cut.anchors) expect(labelAt(v, a.point)).toBe(a.id)
    }
    for (const p of d.landmarks ?? []) {
      expect(labelAt(v, voxelToWorld(p.point, v))).toBe(p.anchor)
      for (const [id, voxel] of p.between ?? []) expect(labelAt(v, voxelToWorld(voxel, v))).toBe(id)
    }
  })
  test(d.id + ' | labels stay inside film, cannot overlap, paginate without loss, pick the right ID', () => {
    for (const [w, h, zoom, quarter] of [
      [244, 195, 1, 0],
      [438, 508, 1, 0],
      [790, 620, 1, 1],
      [345, 325, 2.5, 3],
      [380, 295, 1, 2],
    ]) {
      const f = frame(v, d.initialAxis ?? 'axial', w, h, {
        point,
        zoom,
        ww: 360,
        wl: 20,
        tilt: quarter === 3 ? [15, -19] : [0, 0],
        flip: quarter > 0,
        quarter,
        pan: [0, 0],
        showCross: true,
        selected: d.initialLabel,
        hovered: 0,
        invert: false,
      })
      const shown = new Set<number>()
      const view = leaderPage(f, items, 'vi', style)
      for (let i = 0; i < view.pages; i++) {
        const page = leaderPage(f, items, 'vi', style, i)
        for (const a of page.entries) {
          expect(leaderAt([a.x + 3, a.y], page)?.id).toBe(a.id)
          expect(labelAt(v, toWorld(a.target, f))).toBe(a.id)
          expect(a.x >= 0 && a.x + a.width <= w && a.y >= a.height / 2 && a.y + a.height / 2 <= h).toBe(true)
          expect(shown.has(a.id)).toBe(false)
          shown.add(a.id)
          for (const b of page.entries)
            if (a !== b) {
              expect(
                Math.abs(a.y - b.y) >= (a.height + b.height) / 2 ||
                  a.x + a.width < b.x ||
                  b.x + b.width < a.x,
              ).toBe(true)
            }
        }
      }
      expect(shown.size).toBe(view.count)
      if (zoom === 1) expect(shown.size).toBe(section(v, f.b).anchors.length)
    }
    const filtered = maskStyle(items, [d.initialLabel], defaultAlpha(d), ['bone'], 'fill', 0.5, true)
    expect(visibleMask(filtered, d.initialLabel)).toBe(false)
    for (const item of items.filter((s) => s.category === 'bone'))
      expect(visibleMask(filtered, item.id)).toBe(false)
  })
}
test('links are case-insensitive, choose the longest known name and never invent a side', () => {
  const vi = termIndex(structuresFor('thorax'), 'vi')
  expect(
    vi('THÂN ĐỘNG MẠCH PHỔI và động mạch phổi')
      .filter((w) => w.id)
      .map((w) => w.id),
  ).toEqual([69, 35])
  expect(
    vi('Tâm thất trái nối với tâm nhĩ trái.')
      .filter((w) => w.id)
      .map((w) => w.id),
  ).toEqual([31, 33])
  const en = termIndex(structuresFor('thorax'), 'en')
  expect(en('Left ventricle.').find((w) => w.id)?.id).toBe(31)
  expect(termIndex(structuresFor('abdomen'), 'vi')('Thận').some((w) => w.id)).toBe(false)
})
