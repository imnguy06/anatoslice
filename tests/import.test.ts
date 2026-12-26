import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { it, expect } from 'vitest'
import { readDicom, stack, assemble } from '../src/lib/dicom'
import { readNifti } from '../src/lib/localNifti'
import { canonical, validatePair, rasGrid, count } from '../src/lib/spatial'
import type { Native } from '../src/lib/spatial'
import { rle } from '../src/lib/codecs'
import { importStudy } from '../src/lib/importStudy'
import { loadLocal } from '../src/lib/local'
import { get } from '../src/stores/study'
import { primary } from '../src/lib/catalog'
import type { V } from '../src/lib/space'
const data = (name: string) => new Uint8Array(readFileSync('tests/phantoms/' + name))
const dcm = (name: string) => readDicom(data(name + '.dcm'))
const file = (name: string) => ({ files: [new File([data(name)], name)], hu: false })
const quiet = () => {}
const point = (im: Native, origin: V) =>
  canonical(im, { origin, dims: [1, 1, 1], spacing: [1, 1, 1] }).values[0]

it.each(['multi', 'rle', 'jls', 'j2k'])(
  'decodes all %s frames with reversed z, per-frame slope, and shared oblique geometry',
  async (name) => {
    const slices = await dcm(name)
    expect(slices).toHaveLength(3)
    for (const [i, s] of slices.entries()) {
      expect(s.hu).toBe(true)
      expect(s.pos).toEqual([0, 0, 4 - 2 * i])
      expect(s.iop).toEqual([
        [0.8, 0.6, 0],
        [-0.6, 0.8, 0],
      ])
      expect(s.pixels.every((value, j) => value === (j + i * 20) * (1 + i) - 1024)).toBe(true)
    }
    const im = stack(slices),
      m = canonical(im)
    expect(m.resampled).toBe(true)
    expect(m.dims).toEqual([90, 90, 3])
    expect(m.values[0]).toBeNaN()
    // LPS (6.3,44.1,2) is the physical centre of the middle, rotated frame.
    expect(point(im, [-6.3, -44.1, 2])).toBeCloseTo((2047.5 + 20) * 2 - 1024)
    expect(point(im, [-0.8, -0.6, 0])).toBeCloseTo((1 + 40) * 3 - 1024)
    expect(point(im, [0.6, -0.8, 4])).toBeCloseTo(64 - 1024)
  },
)
it('matches the JPEG lossless SV1 raster to the explicit VR source exactly', async () => {
  const [a] = await dcm('raw'),
    [b] = await dcm('lossless')
  expect(a.pixels).toEqual(b.pixels)
})
it('decodes 8-bit baseline JPEG with a small lossy tolerance', async () => {
  const [a] = await dcm('baseline')
  const mae = a.pixels.reduce((sum, n, i) => sum + Math.abs((i % 256) - 1024 - n), 0) / 4096
  expect(mae).toBeLessThan(2)
})
it('rejects corrupt RLE offsets, literal overflows and undersized frames', () => {
  const part = new Uint8Array(68)
  part[0] = 1
  part[4] = 64
  part[64] = 1
  part[65] = 3
  part[66] = 9
  expect([...rle(part, 2, 1)]).toEqual([3, 9])
  expect(() => rle(part, 1, 1)).toThrow()
  expect(() => rle(part.slice(0, 66), 2, 1)).toThrow()
  part[4] = 60
  expect(() => rle(part, 2, 1)).toThrow()
})
it.each(['oblique', 'oblique2'])(
  'reads scalar %s NIfTI sform or qform, scaling and physical coordinates',
  async (name) => {
    const im = await readNifti(data(name + '.nii.gz').buffer, false)
    expect(im.dims).toEqual([15, 15, 3])
    expect(im.origin).toEqual([12, -4, 0])
    expect(im.hu).toBe(false)
    expect(im.basis[0][0]).toBeCloseTo(0.8)
    expect(im.basis[1][0]).toBeCloseTo(-0.6)
    expect(im.basis[2][2]).toBeCloseTo(2)
    expect(point(im, [13.4, 5.8, 2])).toBeCloseTo((7 + 7 * 15 + 225) * 2 - 100)
    expect(canonical(im).values.some(Number.isNaN)).toBe(true)
  },
)
it('refuses unknown spatial units, 4D NIfTI, missing transforms and truncated pixels', async () => {
  const bytes = gunzipSync(data('oblique.nii.gz'))
  for (const [index, val] of [
    [123, 0],
    [254, 0],
    [40, 4],
  ]) {
    const im = new Uint8Array(bytes)
    im[index] = val
    if (index === 40) im[48] = 5
    await expect(readNifti(im.buffer, false)).rejects.toThrow()
  }
  await expect(readNifti(new Uint8Array(bytes.subarray(0, 480)).buffer, false)).rejects.toThrow()
})
it('holds both the native and resampled grids to the voxel limit', async () => {
  expect(() => count([512, 512, 512])).toThrow('size')
  await expect(readDicom(data('multi.dcm'), 10000)).rejects.toThrow('size')
  expect(() => rasGrid({ ...native(), dims: [3, 3, 3], values: new Float32Array(27) }, 24)).toThrow('size')
})
function native(): Native {
  return {
    dims: [3, 3, 3],
    values: Float32Array.from({ length: 27 }, (_, i) => i),
    modality: 'MR',
    hu: false,
    mono1: false,
    basis: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    origin: [0, 0, 0],
    dicom: { series: 'b', session: 'study', subject: 'same', frame: 'fixed' },
  }
}
it('resamples a second grid in patient mm, not by matching fractional position', () => {
  const a = native(),
    b = native()
  a.dicom!.series = 'a'
  b.origin = [1, 0, 0]
  validatePair(a, b)
  const result = canonical(b, rasGrid(a))
  expect(result.values[0]).toBeNaN()
  expect(result.values[1]).toBe(0)
  expect(result.values[2]).toBe(1)
  expect(result.resampled).toBe(true)
})
it('rejects the same series, unrelated subjects/studies, missing UIDs and non-overlap', () => {
  const a = native(),
    b = native()
  expect(() => validatePair(a, b)).toThrow('registration')
  a.dicom!.series = 'a'
  for (const field of ['session', 'subject', 'frame']) {
    expect(() => validatePair(a, { ...b, dicom: { ...b.dicom!, [field]: 'other' } })).toThrow('registration')
  }
  expect(() => validatePair(a, { ...b, origin: [2.9, 0, 0] })).toThrow('registration')
  b.dicom!.frame = a.dicom!.frame = ''
  expect(() => validatePair(a, b)).toThrow('registration')
})
it('requires explicit consent even for compatible frames; no identifiers survive import', async () => {
  const request = { primary: file('raw.dcm'), partner: file('mr.dcm'), confirmed: false }
  await expect(importStudy(request, quiet)).rejects.toThrow('registration')
  const pair = await importStudy({ ...request, confirmed: true }, quiet)
  for (const image of [pair.image, pair.other!]) {
    expect(Object.keys(image).sort()).toEqual([
      'dims',
      'format',
      'hu',
      'modality',
      'mono1',
      'resampled',
      'spacing',
      'values',
    ])
    expect(image.values.buffer.byteLength).toBe(image.values.byteLength)
  }
  expect(pair.image.values[0]).toBe(4095 - 1024)
  expect(pair.other!.values[0]).toBe(4095)
  expect(pair.other!.hu).toBe(false)
  loadLocal(pair)
  expect(get().layout).toBe('compare')
  expect(get().ww).not.toBe(get().second.ww)
  const before = get().ww,
    alt = get().second.ww
  get().setSeries(true)
  expect([get().ww, get().second.ww]).toEqual([alt, before])
  get().reset()
  expect(get().alternate).toBe(false)
  expect([get().ww, get().second.ww]).toEqual([before, alt])
  get().chooseDataset(primary)
})
it('pairs matching NIfTI transforms only; never cross-pairs DICOM and NIfTI', async () => {
  const a = await readNifti(data('oblique.nii.gz').buffer, false)
  validatePair(a, { ...a })
  expect(() => validatePair(a, { ...a, origin: [0, 0, 0] })).toThrow()
  expect(() => validatePair(a, { ...a, niftiSpace: 4 })).toThrow()
  expect(() => validatePair(a, native())).toThrow()
  const req = { primary: file('oblique.nii.gz'), partner: file('oblique.nii.gz'), confirmed: true }
  const m = await importStudy(req, quiet)
  expect(m.image.values).toEqual(m.other?.values)
})
it('exposes exact DICOM positions only until canonicalization', async () => {
  const slices = await dcm('raw')
  const m = assemble(slices)
  expect(m.resampled).toBe(false)
  expect(m).not.toHaveProperty('origin')
  expect(m).not.toHaveProperty('dicom')
})
