import dicomParser from 'dicom-parser'
import type { DataSet, Element } from 'dicom-parser'
import { cross, dot, length, sub, scale } from './space'
import type { V } from './space'
import { canonical, MAX_COUNT, count } from './spatial'
import type { Native } from './spatial'
import { decodeFrame } from './codecs'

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
  session?: string
  frame?: string
  subject?: string
  hu: boolean
  mono1: boolean
}
const val = (ds: DataSet, tag: string) => ds.string('x' + tag)?.trim() ?? ''
const num = (ds: DataSet, tag: string, i = 0) => ds.floatString('x' + tag, i)
const vec = (ds: DataSet, tag: string, i = 0): V => [
  num(ds, tag, i)!,
  num(ds, tag, i + 1)!,
  num(ds, tag, i + 2)!,
]
function single(ds: DataSet | undefined, tag: string) {
  const sequence = ds?.elements['x' + tag]
  if (!sequence) return
  if (sequence.items?.length !== 1 || !sequence.items[0].dataSet) throw Error('geometry')
  return sequence.items[0].dataSet
}
// A basic offset table is optional. Never guess how to split multiple
// fragments into frames if an unambiguous boundary cannot be established.
function offsets(ds: DataSet, pix: Element, n: number) {
  const parts = pix.fragments
  if (!parts?.length || parts.length < n) throw Error('pixels')
  const table = pix.basicOffsetTable?.length
    ? pix.basicOffsetTable
    : n === 1
      ? [0]
      : parts.length === n
        ? parts.map((f) => f.offset)
        : dicomParser.createJPEGBasicOffsetTable(ds, pix)
  const starts = new Set(parts.map((f) => f.offset))
  if (
    table.length !== n ||
    table[0] !== 0 ||
    table.some((p, i) => !starts.has(p) || (i > 0 && p <= table[i - 1]))
  )
    throw Error('pixels')
  return table
}
const base = '1.2.840.10008.1.2'
export async function readDicom(
  bytes: Uint8Array,
  limit = MAX_COUNT,
  onFrame?: (p: number) => void,
): Promise<Slice[]> {
  const ds = dicomParser.parseDicom(bytes, {
    inflater: () => {
      throw Error('syntax')
    },
  })
  const short = (tag: string) => ds.uint16('x' + tag)
  const syntax = val(ds, '00020010')
  const kind =
    syntax === base || syntax === base + '.1'
      ? 'raw'
      : syntax.startsWith(base + '.')
        ? syntax.slice(base.length + 1)
        : ''
  const pix = ds.elements.x7fe00010
  const n = Number(val(ds, '00280008') || 1)
  const width = short('00280011')!,
    height = short('00280010')!
  const bits = short('00280100')!,
    stored = short('00280101')!,
    rep = short('00280103')
  const photo = val(ds, '00280004')
  const total = count([width, height, n], limit)
  if (!kind || !pix || Boolean(pix.encapsulatedPixelData) !== (kind !== 'raw') || short('00280002') !== 1)
    throw Error('syntax')
  if (
    !['MONOCHROME1', 'MONOCHROME2'].includes(photo) ||
    ![8, 16].includes(bits) ||
    !(stored >= 1 && stored <= bits) ||
    short('00280102') !== stored - 1 ||
    !(rep === 0 || rep === 1) ||
    (kind === 'raw' && (pix.length < (total * bits) / 8 || pix.length > (total * bits) / 8 + 1))
  )
    throw Error('pixels')
  const uid = val(ds, '0020000e'),
    modality = val(ds, '00080060')
  if (!uid || !['CT', 'MR'].includes(modality) || !['', 'BIPED'].includes(val(ds, '00102210')))
    throw Error('series')
  // These identifiers are used solely in the worker. Never pass a Slice,
  // DataSet, Native, UID, filename or parser exception to the viewer.
  const session = val(ds, '0020000d'),
    frame = val(ds, '00200052'),
    subject = val(ds, '00100020')
  const shared = single(ds, '52009229'),
    frames = ds.elements.x52009230?.items
  if ((frames && frames.length !== n) || (n > 1 && !frames)) throw Error('geometry')
  const table = kind === 'raw' ? null : offsets(ds, pix, n)
  const high = 1 << (stored - 1),
    mask = (1 << stored) - 1,
    stride = (width * height * bits) / 8
  const result: Slice[] = []
  for (let k = 0; k < n; k++) {
    const pf = frames?.[k]?.dataSet
    const group = (tag: string) => single(pf, tag) ?? single(shared, tag) ?? ds
    const position = group('00209113'),
      orientation = group('00209116')
    const sizing = group('00289110'),
      transform = group('00289145')
    const pos = vec(position, '00200032')
    const iop: [V, V] = [vec(orientation, '00200037'), vec(orientation, '00200037', 3)]
    const dx = num(sizing, '00280030', 1)!,
      dy = num(sizing, '00280030')!
    if (![...pos, ...iop[0], ...iop[1], dx, dy].every(Number.isFinite) || !(dx > 0 && dy > 0))
      throw Error('orientation')
    if (ds.elements.x00283000 || transform.elements.x00283000) throw Error('scale')
    const slope = num(transform, '00281053'),
      intercept = num(transform, '00281052')
    if (
      (slope == null) !== (intercept == null) ||
      slope === 0 ||
      !Number.isFinite(slope ?? 1) ||
      !Number.isFinite(intercept ?? 0)
    )
      throw Error('scale')
    const type = val(transform, '00281054'),
      original = val(ds, '00080008').split('\\')
    const hu =
      modality === 'CT' &&
      slope != null &&
      intercept != null &&
      (type === 'HU' ||
        (!type &&
          original[0] === 'ORIGINAL' &&
          !!original[2] &&
          original[2] !== 'LOCALIZER' &&
          val(ds, '00189361') !== 'YES'))
    const output = table
      ? await decodeFrame(kind, dicomParser.readEncapsulatedImageFrame(ds, pix, k, table), {
          width,
          height,
          bits,
          stored,
          signed: rep === 1,
        })
      : ds.byteArray.subarray(pix.dataOffset + k * stride, pix.dataOffset + (k + 1) * stride)
    if (output.byteLength !== stride) throw Error('pixels')
    const pixels = new Float32Array(width * height)
    const data = new DataView(output.buffer, output.byteOffset, output.byteLength)
    for (let i = 0; i < pixels.length; i++) {
      let value = (bits === 8 ? data.getUint8(i) : data.getUint16(i * 2, true)) & mask
      if (rep === 1 && value >= high) value -= high * 2
      pixels[i] = value * (slope ?? 1) + (intercept ?? 0)
    }
    result.push({
      uid,
      session,
      frame,
      subject,
      modality,
      pixels,
      hu,
      width,
      height,
      mono1: photo === 'MONOCHROME1',
      pos,
      iop,
      dx,
      dy,
      thickness: num(sizing, '00180088') ?? num(sizing, '00180050') ?? 1,
    })
    onFrame?.((k + 1) / n)
  }
  return result
}
const ras = (a: V): V => [-a[0], -a[1], a[2]]
const similar = (a: number, b: number, tol = 0.0001) => Math.abs(a - b) <= tol
export function stack(slices: Slice[]): Native {
  if (!slices.length) throw Error('empty')
  const first = slices[0],
    { width, height, iop, uid, modality, dx, dy, hu, mono1, session = '', frame = '', subject = '' } = first
  const dims: V = [width, height, slices.length]
  const size = count(dims)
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
      (s.session ?? '') !== session ||
      (s.frame ?? '') !== frame ||
      (s.subject ?? '') !== subject ||
      s.width !== width ||
      s.height !== height ||
      s.pixels.length !== width * height ||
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
  const normal = cross(...iop)
  const z = scale(normal, 1 / length(normal))
  slices.sort((a, b) => dot(a.pos, z) - dot(b.pos, z))
  const dz =
    slices.length > 1
      ? dot(sub(slices[slices.length - 1].pos, slices[0].pos), z) / (slices.length - 1)
      : first.thickness
  if (!Number.isFinite(dz) || dz <= 0) throw Error('spacing')
  if (
    slices.some((s, i) => length(sub(sub(s.pos, slices[0].pos), scale(z, i * dz))) > Math.min(0.04, dz * 0.2))
  )
    throw Error('spacing')
  const origin = ras(slices[0].pos)
  const values = slices.length === 1 ? slices[0].pixels : new Float32Array(size)
  if (slices.length > 1) slices.forEach((s, i) => values.set(s.pixels, i * width * height))
  return {
    dims,
    origin,
    basis: [scale(ras(iop[0]), dx), scale(ras(iop[1]), dy), scale(ras(z), dz)],
    values,
    modality,
    hu,
    mono1,
    dicom: { series: uid, session, frame, subject },
  }
}
export const assemble = (slices: Slice[]) => canonical(stack(slices))
