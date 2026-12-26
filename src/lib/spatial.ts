/** Private files use absolute RAS millimetres until framing and registration
 * have been checked. Only the resulting local grid and intensities leave the
 * import worker. basis[i] is a COLUMN: the step of input voxel axis i. */
import type { Grid, V } from './space'
import { cross, dot, scale, sub, clamp } from './space'
import type { SourceVolume } from './volume'

export type Basis = [V, V, V]
export type Native = {
  dims: V
  origin: V
  basis: Basis
  values: SourceVolume['values']
  modality: string
  hu: boolean
  mono1: boolean
  dicom?: { session: string; frame: string; series: string; subject: string }
  niftiSpace?: number
}
export type Target = Grid & { origin: V }
export type LocalImage = SourceVolume &
  Pick<Native, 'hu' | 'modality' | 'mono1'> & { resampled: boolean; format: 'nifti' | 'dicom' }
export const MAX_COUNT = 110_000_000
export function count(dims: V, limit = MAX_COUNT) {
  const n = dims[0] * dims[1] * dims[2]
  if (dims.some((x) => !Number.isInteger(x) || x < 1 || x > 2048) || n > limit) throw Error('size')
  return n
}
export function inverse([a, b, c]: Basis): Basis {
  const area = cross(b, c),
    det = dot(a, area)
  if (!Number.isFinite(det) || Math.abs(det) < 1e-8) throw Error('orientation')
  return [scale(area, 1 / det), scale(cross(c, a), 1 / det), scale(cross(a, b), 1 / det)]
}
const eq = (a: V, b: V, epsilon = 0.0001) => a.every((v, i) => Math.abs(v - b[i]) <= epsilon)
const axes = [0, 1, 2]
/** Test coverage in native voxel coordinates in both directions. Shared
 * frame UIDs can also label disjoint acquisitions of the same subject. */
function overlaps(a: Native, b: Native) {
  const inv = inverse(b.basis)
  let inside = 0
  for (let k = 0; k < 5; k++)
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 5; i++) {
        const pos = [i, j, k].map((v, m) => ((v + 0.5) * a.dims[m]) / 5 - 0.5)
        const delta = axes.map(
          (m) => a.origin[m] - b.origin[m] + a.basis.reduce((x, col, r) => x + col[m] * pos[r], 0),
        ) as V
        if (
          inv.every((row, r) => {
            const t = dot(row, delta)
            return t >= -0.5 && t < b.dims[r] - 0.5
          })
        )
          inside++
      }
  return inside >= 32
}
export function validatePair(a: Native, b: Native) {
  const x = a.dicom,
    y = b.dicom
  if (x && y) {
    // A shared series name or matrix size alone does not imply alignment.
    if (
      !x.session ||
      !x.frame ||
      x.session !== y.session ||
      x.frame !== y.frame ||
      x.subject !== y.subject ||
      x.series === y.series
    )
      throw Error('registration')
    if (!overlaps(a, b) || !overlaps(b, a)) throw Error('registration')
  } else if (
    x ||
    y ||
    !a.niftiSpace ||
    a.niftiSpace !== b.niftiSpace ||
    !eq(a.dims, b.dims, 0) ||
    !eq(a.origin, b.origin) ||
    !a.basis.every((col, i) => eq(col, b.basis[i]))
  ) {
    throw Error('registration')
  }
}
export function rasGrid(im: Native, limit = MAX_COUNT): Target {
  const { dims, basis, origin } = im
  if (!origin.every(Number.isFinite) || count(dims) !== im.values.length) throw Error('geometry')
  const inv = inverse(basis)
  const spacing: V = [1, 1, 1],
    out: V = [0, 0, 0],
    corner: V = [0, 0, 0]
  for (const k of axes) {
    // World step corresponding to one voxel along a canonical axis.
    const aligned = basis.find((col) => Math.abs(col[k]) > 0 && col.every((x, j) => j === k || x === 0))
    const step =
      aligned && basis.every((col) => col === aligned || col[k] === 0)
        ? Math.abs(aligned[k])
        : 1 / Math.hypot(inv[0][k], inv[1][k], inv[2][k])
    if (!Number.isFinite(step) || step <= 0) throw Error('orientation')
    const width = basis.map((v, i) => v[k] * (dims[i] - 1))
    const length = Math.abs(width[0]) + Math.abs(width[1]) + Math.abs(width[2])
    out[k] = 1 + Math.ceil(length / step - 1e-6)
    spacing[k] = step
    corner[k] = origin[k] + (width[0] + width[1] + width[2] - (out[k] - 1) * step) / 2
  }
  count(out, limit)
  return { dims: out, spacing, origin: corner }
}
/** Exact signed-permutation copy when possible, including sagittal acquisitions.
 * Otherwise solve the inverse affine ONCE for the requested physical RAS grid.
 * No affine is discarded and padding is NaN, never an invented HU measurement. */
export function canonical(im: Native, target?: Target, limit = MAX_COUNT): LocalImage {
  const natural = rasGrid(im, target ? Number.MAX_SAFE_INTEGER : limit)
  const grid = target ?? natural
  const { dims, spacing, origin } = grid
  const size = count(dims, limit)
  const { values: input, modality, hu, mono1, basis } = im
  const [nx, ny, nz] = im.dims,
    [w, h, d] = dims
  const matrix = inverse(basis)
  const cardinal = basis.map((v) => v.findIndex((x) => Math.abs(x) > 1e-6))
  const exact =
    eq(dims, natural.dims, 0) &&
    eq(spacing, natural.spacing, 1e-7) &&
    eq(origin, natural.origin, 1e-6) &&
    new Set(cardinal).size === 3 &&
    basis.every((v, i) => v.every((x, j) => j === cardinal[i] || Math.abs(x) < 1e-7))
  const format: LocalImage['format'] = im.dicom ? 'dicom' : 'nifti'
  const out = { modality, hu, mono1, dims, spacing, resampled: !exact, format }
  if (exact) {
    const strides = [1, w, w * h]
    let base = 0
    const [sx, sy, sz] = cardinal.map((a, i) => {
      if (basis[i][a] > 0) return strides[a]
      base += (dims[a] - 1) * strides[a]
      return -strides[a]
    })
    if (!base && sx === 1 && sy === nx && sz === nx * ny) return { ...out, values: input }
    const values = input instanceof Int16Array ? new Int16Array(size) : new Float32Array(size)
    let src = 0
    for (let k = 0; k < nz; k++)
      for (let j = 0; j < ny; j++) {
        let dst = base + sz * k + sy * j
        for (let i = 0; i < nx; i++, dst += sx) values[dst] = input[src++]
      }
    return { ...out, values }
  }
  if (im.dims.includes(1) && !dims.includes(1)) throw Error('orientation')
  const values = new Float32Array(size)
  const off = sub(origin, im.origin)
  const [ox, oy, oz] = matrix.map((r) => dot(r, off))
  const [dx, dy, dz] = axes.map((k) => matrix.map((r) => r[k] * spacing[k]))
  const xy = nx * ny
  let copied = 0,
    p = 0
  for (let k = 0; k < d; k++)
    for (let j = 0; j < h; j++) {
      let u = ox + dz[0] * k + dy[0] * j,
        v = oy + dz[1] * k + dy[1] * j,
        r = oz + dz[2] * k + dy[2] * j
      for (let i = 0; i < w; i++, p++, u += dx[0], v += dx[1], r += dx[2]) {
        if (u < -0.5 || u >= nx - 0.5 || v < -0.5 || v >= ny - 0.5 || r < -0.5 || r >= nz - 0.5) {
          values[p] = NaN
          continue
        }
        const x = clamp(u, 0, nx - 1),
          y = clamp(v, 0, ny - 1),
          z = clamp(r, 0, nz - 1)
        const a = x | 0,
          b = y | 0,
          c = z | 0
        const t = a + b * nx + c * xy,
          right = a + 1 === nx ? 0 : 1,
          next = b + 1 === ny ? 0 : nx,
          upper = c + 1 === nz ? 0 : xy
        const fx = x - a,
          fy = y - b,
          fz = z - c
        const low =
          (input[t] * (1 - fx) + input[t + right] * fx) * (1 - fy) +
          (input[t + next] * (1 - fx) + input[t + next + right] * fx) * fy
        const high =
          (input[t + upper] * (1 - fx) + input[t + upper + right] * fx) * (1 - fy) +
          (input[t + upper + next] * (1 - fx) + input[t + upper + next + right] * fx) * fy
        values[p] = low * (1 - fz) + high * fz
        if (Number.isFinite(values[p])) copied++
      }
    }
  if (!copied || (target && copied < size * 0.05)) throw Error('registration')
  return { ...out, values }
}
