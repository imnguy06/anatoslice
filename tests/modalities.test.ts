import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { datasets, preset, structuresFor } from '../src/lib/catalog'
import type { FileInfo, Manifest } from '../src/lib/catalog'
import { axes, linearIndex, plane, project, unproject, voxelToWorld } from '../src/lib/space'
import { activeVolume, get, change, step } from '../src/stores/study'
import type { Volume } from '../src/lib/volume'
import { intensity, labelAt } from '../src/lib/volume'
import { integrate, includesLabel, projectPoint, renderFilm } from '../src/lib/projection'
import type { Input } from '../src/lib/projection'
const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const packed = (file: FileInfo) => readFileSync('public/' + file.url)
const unpack = (file: FileInfo) => gunzipSync(packed(file))
const sha = (data: Buffer) => createHash('sha256').update(data).digest('hex')
for (const d of datasets.filter((d) => d.id !== 'thorax')) {
  const m: Manifest = json('public/' + d.manifest)
  const qa = json('docs/qa/' + d.id + '.json')
  const config = json('scripts/prepare-data/' + d.id + '.json')
  const labels = unpack(m.labels).subarray(352)
  test(
    d.id + ' matches the decoded mesh, cropped orientations, initial label and every anchor in MPR',
    () => {
      expect(sha(packed(m.model))).toBe(qa.sha256)
      expect(sha(packed(m.labels))).toBe(m.labels.sha256)
      expect(qa.maxMm).toBeLessThan(1)
      expect(qa.p95mm).toBeLessThan(0.5)
      expect(qa.structures.length).toBe(structuresFor(d.id).length)
      expect(labels[linearIndex(voxelToWorld(d.initialPoint, m), m)]).toBe(d.initialLabel)
      for (const s of m.objects) {
        const p = voxelToWorld(s.point, m)
        for (const a of axes) {
          const frame = plane(m, p, a)
          expect(labels[linearIndex(unproject(...project(p, frame), frame), m)]).toBe(s.id)
        }
      }
    },
  )
  test(d.id + ' has patient right on screen left in axial and coronal images', () => {
    for (const a of ['axial', 'coronal'] as const) {
      const frame = plane(m, voxelToWorld(d.initialPoint, m), a)
      const x = (id: number) => project(voxelToWorld(m.objects.find((o) => o.id === id)!.point, m), frame)[0]
      for (const [r, l] of config.rightLeftPairs) expect(x(r)).toBeLessThan(x(l))
    }
  })
  for (const seq of m.sequences ? Object.values(m.sequences) : [{ image: m.ct!, preview: m.preview! }]) {
    test(seq.image.url + ' has a matching RAS preview and unmodified grid metadata', () => {
      const full = unpack(seq.image),
        preview = unpack(seq.preview)
      const mask = unpack(m.labels)
      expect(sha(full)).toBe(seq.image.rawSha256)
      expect(sha(preview)).toBe(seq.preview.rawSha256)
      expect(full.subarray(280, 328).equals(mask.subarray(280, 328))).toBe(true)
      for (let k = 0; k < 3; k++) {
        expect(full.readFloatLE(280 + k * 20)).toBe(m.spacing[k])
        expect(preview.readFloatLE(280 + k * 20)).toBe(2 * m.spacing[k])
        expect(preview.readUInt16LE(42 + k * 2) * 2 - 1).toBe(m.dims[k])
      }
      for (const a of [full, preview, mask]) expect(a.subarray(148, 228).every((x) => !x)).toBe(true)
      const [nx, ny, nz] = m.dims
      let i = 0,
        differences = 0
      for (let z = 0; z < nz; z += 2)
        for (let y = 0; y < ny; y += 2)
          for (let x = 0; x < nx; x += 2) {
            if (preview.readInt16LE(352 + 2 * i++) !== full.readInt16LE(352 + 2 * (x + nx * (y + ny * z))))
              differences++
          }
      expect(differences).toBe(0)
    })
  }
}
test('MRI switches without moving the plane or confusing units and retains two independent windows', () => {
  const d = datasets.find((d) => d.id === 'brain')!
  const m: Manifest = json('public/' + d.manifest)
  const labels = unpack(m.labels).subarray(352)
  function create(name: 'T1' | 'T2'): Volume {
    const seq = m.sequences![name],
      data = unpack(seq.image)
    return {
      dims: m.dims,
      spacing: m.spacing,
      meta: m,
      labels,
      key: 'brain',
      hu: false,
      quality: 'full',
      image: {
        dims: m.dims,
        spacing: m.spacing,
        values: new Int16Array(data.buffer, data.byteOffset + 352, (data.length - 352) / 2),
      },
      modality: 'MRI ' + name,
      signalScale: seq.signalScale,
      window: { ww: seq.width, wl: seq.level, presetId: name },
    }
  }
  const v = { ...create('T1'), partner: create('T2') }
  get().chooseDataset(d)
  change({ volume: v })
  get().reset()
  expect(labelAt(v, get().point)).toBe(1)
  expect(intensity(v, 1005)).toBe('10.05')
  expect(() => preset('T1')).toThrow()
  get().focus(13)
  const pos = get().point
  const ix = linearIndex(pos, v)
  expect(v.image.values[ix]).toBeLessThan(v.partner.image.values[ix])
  change({ ww: 8123, presetId: '', tilt: [7, -30] })
  get().setSeries(true)
  expect(get().point).toEqual(pos)
  expect(activeVolume(get())?.modality).toBe('MRI T2')
  expect(activeVolume(get(), true)?.modality).toBe('MRI T1')
  expect(get().second.ww).toBe(8123)
  step(1)
  expect(get().tilt).toEqual([7, -30])
  get().setSeries(false)
  expect(get().ww).toBe(8123)
  get().setPreset('T2')
  expect(get().ww).toBe(m.sequences!.T2.width)
  get().reset()
  expect(get().ww).toBe(m.sequences!.T1.width)
})
const input: Input = {
  image: {
    dims: [3, 2, 2],
    spacing: [1, 1, 2],
    values: Int16Array.from([0, -1000, 1000, -1000, 0, -1000, -1000, 0, 0, 0, -1000, 1000]),
  },
  labels: Uint8Array.from([1, 0, 2, 0, 0, 0, 0, 0, 31, 0, 0, 35]),
  highest: 35,
}
test('DRR integrates through the entire CT depth, with R at left, S at top and all labels on the ray', () => {
  const r = integrate(input, 0)
  expect([...r.field]).toEqual([3, 1, 1, 2, 1, 1])
  expect(includesLabel(r, 0, 35)).toBe(true)
  expect(includesLabel(r, 0, 31)).toBe(true)
  expect(includesLabel(r, 0, 2)).toBe(false)
  expect(projectPoint(r.g, [2, 1, 2])).toEqual([0, 0])
  expect(renderFilm(r, 0, 1, false)).not.toEqual(renderFilm(r, 31, 1, false))
})
test('lateral DRR has A at left, reversing the angle mirrors the field, and oblique rays are different', () => {
  const l = integrate(input, 90),
    r = integrate(input, -90)
  expect([...l.field]).toEqual([3, 2, 1, 3])
  expect([...r.field]).toEqual([2, 3, 3, 1])
  expect(projectPoint(l.g, [0, 1, 2])).toEqual([0, 0])
  const oblique = integrate(input, 40)
  expect(oblique.field.some((n) => n !== Math.round(n))).toBe(true)
  expect(() => integrate(input, 91)).toThrow()
})
test('path length in millimetres, no projection on a mismatched mask', () => {
  const im: Input = { ...input, image: { ...input.image, spacing: [2, 3, 1], values: new Int16Array(12) } }
  expect([...integrate(im, 0).field].every((x) => x === 6)).toBe(true)
  expect([...integrate(im, 90).field].every((x) => x === 6)).toBe(true)
  expect(() => integrate({ ...im, labels: new Uint8Array(24) }, 0)).toThrow(/mask/)
})
