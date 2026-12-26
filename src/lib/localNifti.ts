/** Header-only reader in the private import worker. NiiVue still decodes
 * published atlases. Do not copy names, header extensions or descriptions
 * into the local viewer, even as a hidden prefix of a TypedArray. */
import { isNIFTI1, isNIFTI2, readHeader } from 'nifti-reader-js'
import { cross, dot } from './space'
import type { V } from './space'
import type { Basis, Native } from './spatial'
import { count, MAX_COUNT } from './spatial'
import { gunzip } from './inflate'

export async function readNifti(buffer: ArrayBuffer, hu: boolean, limit = MAX_COUNT): Promise<Native> {
  const raw = await gunzip(buffer)
  const one = isNIFTI1(raw)
  if (!one && !isNIFTI2(raw)) throw Error('syntax')
  const bytes = one ? 348 : 540
  const h = readHeader(raw.slice(0, bytes))
  if (h.dims[0] < 3 || h.dims[0] > 7 || h.dims.slice(4, h.dims[0] + 1).some((d) => d !== 1))
    throw Error('series')
  const dims = h.dims.slice(1, 4) as V,
    n = count(dims, limit)
  const mm = ({ 1: 1000, 2: 1, 3: 0.001 } as Record<number, number>)[h.xyzt_units & 7]
  if (!mm || !(h.sform_code > 0 || h.qform_code > 0)) throw Error('orientation')
  const data = new DataView(raw)
  const little = h.littleEndian
  const row = (offset: number) =>
    one ? data.getFloat32(280 + 4 * offset, little) : data.getFloat64(400 + 8 * offset, little)
  const indices = [0, 1, 2]
  const q = h.qform_code > 0 ? h.getQformMat() : null
  const column = (i: number) => indices.map((k) => mm * (h.sform_code > 0 ? row(k * 4 + i) : q![k][i])) as V
  const origin = column(3),
    basis = indices.map(column) as Basis
  // Use sform if provided. Two transforms may represent different spaces
  // but a mirrored handedness is ambiguous; never guess the patient's side.
  if (q && h.sform_code > 0) {
    const [a, b, c] = indices.map((i) => indices.map((k) => q[k][i]) as V)
    if (dot(a, cross(b, c)) * dot(basis[0], cross(basis[1], basis[2])) <= 0) throw Error('orientation')
  }
  const step = h.numBitsPerVoxel / 8,
    offset = h.vox_offset
  const readers: Record<number, [number, (i: number) => number]> = {
    2: [1, (i) => data.getUint8(i)],
    256: [1, (i) => data.getInt8(i)],
    4: [2, (i) => data.getInt16(i, little)],
    512: [2, (i) => data.getUint16(i, little)],
    8: [4, (i) => data.getInt32(i, little)],
    768: [4, (i) => data.getUint32(i, little)],
    16: [4, (i) => data.getFloat32(i, little)],
    64: [8, (i) => data.getFloat64(i, little)],
  }
  const reader = readers[h.datatypeCode]
  if (
    !reader ||
    step !== reader[0] ||
    !Number.isInteger(offset) ||
    offset < bytes + 4 ||
    offset + n * step > raw.byteLength
  )
    throw Error('pixels')
  const slope = h.scl_slope || 1,
    shift = h.scl_slope ? h.scl_inter : 0
  if (!Number.isFinite(slope) || !Number.isFinite(shift)) throw Error('scale')
  const values = h.datatypeCode === 4 && slope === 1 && !shift ? new Int16Array(n) : new Float32Array(n)
  for (let i = 0; i < n; i++) values[i] = reader[1](offset + step * i) * slope + shift
  return {
    origin,
    basis,
    values,
    dims,
    hu,
    mono1: false,
    niftiSpace: h.sform_code || h.qform_code,
    modality: hu ? 'CT' : 'NIfTI',
  }
}
