import dicomParser from 'dicom-parser'
import { cross, dot, length, sub, scale } from './space'
import type { V } from './space'
import type { SourceVolume } from './volume'

export type Slice = {
  width: number
  height: number
  pixels: Float32Array
  iop: [V, V]
  pos: V
  dx: number
  dy: number
  thickness: number
  modality: string
  uid: string
  hu: boolean
  mono1: boolean
}
export function readDicom(bytes: Uint8Array): Slice {
  const ds = dicomParser.parseDicom(bytes)
  const val = (tag: string) => ds.string('x' + tag)?.trim() ?? ''
  const num = (tag: string, n = 0) => ds.floatString('x' + tag, n)
  const short = (tag: string) => ds.uint16('x' + tag)
  const syntax = val('00020010')
  const pix = ds.elements.x7fe00010
  if (
    !['1.2.840.10008.1.2', '1.2.840.10008.1.2.1'].includes(syntax) ||
    !pix ||
    pix.encapsulatedPixelData ||
    short('00280002') !== 1 ||
    +(val('00280008') || 1) !== 1
  )
    throw Error('syntax')
  const width = short('00280011')!,
    height = short('00280010')!
  const bits = short('00280100')!,
    stored = short('00280101')!,
    rep = short('00280103')
  const photo = val('00280004')
  if (
    !['MONOCHROME1', 'MONOCHROME2'].includes(photo) ||
    ![8, 16].includes(bits) ||
    !(stored >= 1 && stored <= bits) ||
    short('00280102') !== stored - 1 ||
    !(rep === 0 || rep === 1) ||
    !(width > 0 && height > 0 && width <= 2048 && height <= 2048) ||
    pix.length < (width * height * bits) / 8
  )
    throw Error('pixels')
  const uid = val('0020000e'),
    modality = val('00080060')
  if (!uid || !['CT', 'MR'].includes(modality) || !['', 'BIPED'].includes(val('00102210')))
    throw Error('series')
  const slope = num('00281053') ?? 1,
    intercept = num('00281052') ?? 0
  if (!slope || !Number.isFinite(intercept) || !Number.isFinite(slope)) throw Error('scale')
  const original = val('00080008').split('\\')
  const type = val('00281054')
  const hu =
    modality === 'CT' &&
    num('00281052') != null &&
    num('00281053') != null &&
    (type === 'HU' ||
      (!type &&
        original[0] === 'ORIGINAL' &&
        !!original[2] &&
        original[2] !== 'LOCALIZER' &&
        val('00189361') !== 'YES'))
  const pixels = new Float32Array(width * height),
    offset = pix.dataOffset
  const data = new DataView(ds.byteArray.buffer, ds.byteArray.byteOffset + offset, pix.length)
  const high = 1 << (stored - 1),
    mask = (1 << stored) - 1
  for (let i = 0; i < pixels.length; i++) {
    let n = (bits === 8 ? data.getUint8(i) : data.getUint16(i * 2, true)) & mask
    if (rep === 1 && n >= high) n -= high * 2
    pixels[i] = n * slope + intercept
  }
  const vec = (tag: string, k = 0): V => [num(tag, k)!, num(tag, k + 1)!, num(tag, k + 2)!]
  return {
    uid,
    modality,
    pixels,
    hu,
    width,
    height,
    mono1: photo === 'MONOCHROME1',
    pos: vec('00200032'),
    iop: [vec('00200037'), vec('00200037', 3)],
    dx: num('00280030', 1)!,
    dy: num('00280030', 0)!,
    thickness: num('00180088') ?? num('00180050') ?? 1,
  }
}
const ras = (a: V): V => [-a[0], -a[1], a[2]]
const similar = (a: number, b: number, tol = 0.0001) => Math.abs(a - b) <= tol
export function assemble(slices: Slice[]): SourceVolume & { modality: string; hu: boolean; mono1: boolean } {
  if (!slices.length) throw Error('empty')
  const first = slices[0],
    { width, height, iop, uid, modality, dx, dy, hu, mono1 } = first
  if (width * height * slices.length > 110_000_000 || slices.length > 2048) throw Error('size')
  if (
    !(dx > 0 && dy > 0) ||
    !Number.isFinite(dx + dy) ||
    iop.some((v) => !similar(length(v), 1)) ||
    !similar(dot(iop[0], iop[1]), 0)
  )
    throw Error('orientation')
  for (const s of slices) {
    if (
      s.uid !== uid ||
      s.width !== width ||
      s.height !== height ||
      s.modality !== modality ||
      s.hu !== hu ||
      s.mono1 !== mono1 ||
      !similar(s.dx, dx) ||
      !similar(s.dy, dy) ||
      !s.pos.every(Number.isFinite) ||
      !s.iop.every((x, i) => similar(length(sub(x, iop[i])), 0))
    )
      throw Error('inconsistent')
  }
  const z = cross(...iop)
  const directions = [...iop, z].map(ras)
  const axes = directions.map((v) => v.findIndex((k) => similar(Math.abs(k), 1)))
  if (
    axes.includes(-1) ||
    new Set(axes).size !== 3 ||
    directions.some((v, i) => v.some((x, k) => k !== axes[i] && Math.abs(x) > 0.0001))
  )
    throw Error('oblique')
  slices.sort((a, b) => dot(a.pos, z) - dot(b.pos, z))
  const dz = slices.length > 1 ? dot(sub(slices[1].pos, slices[0].pos), z) : first.thickness
  if (!Number.isFinite(dz) || dz <= 0) throw Error('spacing')
  if (slices.some((s, i) => length(sub(sub(s.pos, slices[0].pos), scale(z, i * dz))) > 0.04))
    throw Error('gaps or gantry tilt')
  const dims: V = [1, 1, 1],
    spacing: V = [1, 1, 1]
  axes.forEach((a, i) => {
    dims[a] = [width, height, slices.length][i]
    spacing[a] = [dx, dy, dz][i]
  })
  const strides = [1, dims[0], dims[0] * dims[1]]
  let base = 0
  const [sx, sy, sz] = axes.map((a, i) => {
    if (directions[i][a] > 0) return strides[a]
    base += (dims[a] - 1) * strides[a]
    return -strides[a]
  })
  const values = new Float32Array(width * height * slices.length)
  for (let k = 0; k < slices.length; k++) {
    const px = slices[k].pixels
    for (let y = 0; y < height; y++) {
      let out = base + k * sz + y * sy
      for (let x = 0; x < width; x++, out += sx) values[out] = px[y * width + x]
    }
  }
  return { dims, spacing, values, modality, hu, mono1 }
}
