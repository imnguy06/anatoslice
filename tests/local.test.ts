import { it, expect } from 'vitest'
import { readDicom, assemble } from '../src/lib/dicom'
import type { Slice } from '../src/lib/dicom'
import { distance } from '../src/lib/marks'
const image = (z: number): Slice => ({
  mono1: false,
  modality: 'CT',
  uid: 'series1',
  hu: true,
  width: 2,
  height: 2,
  dx: 1.2,
  dy: 0.7,
  thickness: 2,
  iop: [
    [1, 0, 0],
    [0, 1, 0],
  ],
  pos: [0, 0, z],
  pixels: Float32Array.from([z + 10, z + 11, z + 12, z + 13]),
})
it('sorts by plane position and converts patient LPS to RAS, not file name order', () => {
  const m = assemble([image(2), image(0)])
  expect(m.dims).toEqual([2, 2, 2])
  expect(m.spacing).toEqual([1.2, 0.7, 2])
  expect([...m.values]).toEqual([13, 12, 11, 10, 15, 14, 13, 12])
})
it('reorients sagittal acquisitions and keeps millimetres attached to their axes', () => {
  const s = image(0)
  s.iop = [
    [0, 1, 0],
    [0, 0, -1],
  ]
  const m = assemble([s])
  expect(m.dims).toEqual([1, 2, 2])
  expect(m.spacing).toEqual([2, 1.2, 0.7])
  expect([...m.values]).toEqual([13, 12, 11, 10])
})
it('refuses gaps, gantry tilt, duplicates and mixing different series', () => {
  expect(() => assemble([image(0), image(2), image(6)])).toThrow()
  expect(() => assemble([image(0), { ...image(2), pos: [0, 0.2, 2] }])).toThrow()
  expect(() => assemble([image(1), image(1)])).toThrow()
  expect(() => assemble([image(0), { ...image(2), uid: 'other' }])).toThrow()
})
it('reformats an oriented oblique plane but refuses missing direction information', () => {
  const s = image(0)
  s.iop = [
    [0.8, 0.6, 0],
    [-0.6, 0.8, 0],
  ]
  const m = assemble([s])
  expect(m.resampled).toBe(true)
  expect(m.values.some(Number.isFinite)).toBe(true)
  s.iop[0][2] = NaN
  expect(() => assemble([s])).toThrow()
})
it('measures patient mm, including through-plane components', () => {
  expect(distance([4, 5, 3], [7, 9, 15])).toBe(13)
})
it('reads an explicit VR little-endian DICOM and rescales signed 12-bit data', async () => {
  const us = (x: number) => [x & 255, (x >> 8) & 255]
  const ul = (x: number) => [...us(x), ...us(x >>> 16)]
  function field(tag: number, vr: string, value: string | number | number[]) {
    const arr =
      typeof value === 'string'
        ? [...new TextEncoder().encode(value)]
        : typeof value === 'number'
          ? us(value)
          : value
    if (arr.length % 2) arr.push(vr === 'UI' ? 0 : 32)
    return [
      ...us(tag >>> 16),
      ...us(tag),
      ...new TextEncoder().encode(vr),
      ...(vr === 'OW' ? [0, 0, ...ul(arr.length)] : us(arr.length)),
      ...arr,
    ]
  }
  const syntax = field(0x00020010, 'UI', '1.2.840.10008.1.2.1')
  const data = new Uint8Array([
    ...new Uint8Array(128),
    68,
    73,
    67,
    77,
    ...field(0x00020000, 'UL', ul(syntax.length)),
    ...syntax,
    ...field(0x00080060, 'CS', 'CT'),
    ...field(0x0020000e, 'UI', '1.2.3'),
    ...field(0x00200032, 'DS', '0\\0\\0'),
    ...field(0x00200037, 'DS', '1\\0\\0\\0\\1\\0'),
    ...field(0x00280002, 'US', 1),
    ...field(0x00280004, 'CS', 'MONOCHROME2'),
    ...field(0x00280010, 'US', 2),
    ...field(0x00280011, 'US', 2),
    ...field(0x00280030, 'DS', '0.7\\1.2'),
    ...field(0x00280100, 'US', 16),
    ...field(0x00280101, 'US', 12),
    ...field(0x00280102, 'US', 11),
    ...field(0x00280103, 'US', 1),
    ...field(0x00281052, 'DS', '-900'),
    ...field(0x00281053, 'DS', '2'),
    ...field(0x00281054, 'CS', 'HU'),
    ...field(0x7fe00010, 'OW', [...us(0), ...us(4095), ...us(3), ...us(1024)]),
  ])
  const [d] = await readDicom(data)
  expect(d.hu).toBe(true)
  expect([...d.pixels]).toEqual([-900, -902, -894, 1148])
  expect(assemble([d]).spacing).toEqual([1.2, 0.7, 1])
})
