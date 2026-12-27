import type { Grid, V } from './space'
import type { SourceVolume } from './volume'
import { clamp, midpoint } from './space'

export type Input = { image: SourceVolume; labels: Uint8Array; highest: number }
export type Geometry = ReturnType<typeof geometry>
export type Radiograph = ReturnType<typeof integrate>

/** RAS+. A positive quarter turn changes screen-right from L to P.
 * Vertical is always superior at the top. Pixel coordinates refer to centres. */
export function geometry(g: Grid, angle: number) {
  const [nx, ny, nz] = g.dims,
    [dx, dy, dz] = g.spacing
  const c = angle === 90 || angle === -90 ? 0 : Math.cos((angle * Math.PI) / 180)
  const s = angle === 0 ? 0 : Math.sin((angle * Math.PI) / 180)
  const extent = Math.abs(c) * nx * dx + Math.abs(s) * ny * dy
  const width = Math.max(1, Math.min(1024, Math.ceil(extent / Math.min(dx, dy))))
  return { angle, c, s, width, height: nz, du: extent / width, dz, center: midpoint(g) }
}
export function projectPoint(b: Geometry, p: V): [number, number] {
  return [
    (b.width - 1) / 2 - ((p[0] - b.center[0]) * b.c + (p[1] - b.center[1]) * b.s) / b.du,
    (b.height - 1) / 2 - (p[2] - b.center[2]) / b.dz,
  ]
}

/** Build a parallel ray once per column; reuse it for all superior-inferior levels.
 * Integrate in the direction with the smallest physical step in the voxel grid.
 * CT is linear-interpolated, labels use nearest-neighbour. Only the log-domain
 * relative attenuation is displayed, never a quantitative detector reading. */
export function integrate({ image, labels, highest }: Input, angle: number) {
  if (!Number.isFinite(angle) || Math.abs(angle) > 90 || highest > 255) throw Error('geometry')
  const g = geometry(image, angle),
    { width, height, c, s, du, center } = g
  const [nx, ny, nz] = image.dims,
    [dx, dy] = image.spacing
  if (labels.length && labels.length !== image.values.length) throw Error('mask grid')
  if (nx * ny * nz !== image.values.length || width * height > 2_100_000) throw Error('size')
  const alongY = Math.abs(c) * dx >= Math.abs(s) * dy
  const dist = alongY ? dy / Math.abs(c) : dx / Math.abs(s)
  const count = alongY ? ny : nx,
    across = alongY ? nx : ny
  const stride = alongY ? 1 : nx
  const field = new Float32Array(width * height)
  const words = Math.ceil(highest / 32)
  const visible = new Uint32Array(width * height * words)
  const left = new Int32Array(count),
    right = new Int32Array(count),
    weights = new Float32Array(count)
  const values = image.values
  for (let col = 0; col < width; col++) {
    const u = (col - (width - 1) / 2) * du
    let steps = 0
    for (let k = 0; k < count; k++) {
      const a = alongY
        ? (center[0] - (u + s * (k * dy - center[1])) / c) / dx
        : (center[1] - (u + c * (k * dx - center[0])) / s) / dy
      if (a < -0.5 || a >= across - 0.5) continue
      const q = clamp(a, 0, across - 1),
        i = Math.floor(q)
      left[steps] = alongY ? k * nx + i : i * nx + k
      right[steps] = left[steps] + (i === across - 1 ? 0 : stride)
      weights[steps++] = q - i
    }
    for (let row = 0; row < height; row++) {
      const z = (nz - 1 - row) * nx * ny,
        out = row * width + col
      let sum = 0
      for (let i = 0; i < steps; i++) {
        const p = z + left[i],
          q = z + right[i],
          f = weights[i]
        const value = values[p] + (values[q] - values[p]) * f
        if (Number.isFinite(value)) sum += Math.max(0, 1000 + value)
        if (words) {
          const l = labels[f < 0.5 ? p : q] - 1
          if (l >= 0) visible[out * words + (l >>> 5)] |= 1 << (l & 31)
        }
      }
      field[out] = sum * dist * 0.001
    }
  }
  // Robust display range excludes the empty detector. The actual integrated
  // array is retained for the local contrast control, not converted to HU.
  const sampled = []
  for (let i = 0; i < field.length; i += Math.ceil(field.length / 65536))
    if (field[i] > 2) sampled.push(field[i])
  sampled.sort((a, b) => a - b)
  const range = sampled[Math.floor(0.994 * sampled.length)] || 1
  return { g, field, visible, words, range }
}
export function includesLabel(r: Radiograph, i: number, id: number) {
  const offset = (id - 1) >>> 5
  return (
    offset < r.words &&
    i >= 0 &&
    i < r.field.length &&
    !!(r.visible[i * r.words + offset] & (1 << ((id - 1) & 31)))
  )
}
export function renderFilm(
  r: Radiograph,
  highlighted: number,
  contrast: number,
  invert: boolean,
  opacity = 1,
  fill = true,
) {
  const { width: w, height: h } = r.g
  const pixels = new Uint8ClampedArray(w * h * 4)
  const sum = new Float32Array((w + 1) * (h + 1))
  for (let j = 0; j < h; j++) {
    let x = 0
    for (let i = 0; i < w; i++) {
      x += r.field[j * w + i]
      sum[(j + 1) * (w + 1) + i + 1] = sum[j * (w + 1) + i + 1] + x
    }
  }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const p = j * w + i,
        x0 = Math.max(0, i - 5),
        x1 = Math.min(w, i + 6),
        y0 = Math.max(0, j - 5),
        y1 = Math.min(h, j + 6)
      const mean =
        (sum[y1 * (w + 1) + x1] + sum[y0 * (w + 1) + x0] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0]) /
        ((x1 - x0) * (y1 - y0))
      const raw = (r.field[p] + 1.55 * (r.field[p] - mean)) / r.range
      const shade = clamp((raw - 0.48) * contrast + 0.48, 0, 1)
      let a = 0
      if (highlighted && includesLabel(r, p, highlighted)) {
        const edge =
          i === 0 ||
          i === w - 1 ||
          j === 0 ||
          j === h - 1 ||
          !includesLabel(r, p - 1, highlighted) ||
          !includesLabel(r, p + 1, highlighted) ||
          !includesLabel(r, p - w, highlighted) ||
          !includesLabel(r, p + w, highlighted)
        a = opacity * (edge ? 0.96 : fill ? 0.22 : 0)
      }
      const base = 255 * (invert ? 1 - shade : shade) * (1 - a)
      pixels[4 * p] = base + 46 * a
      pixels[4 * p + 1] = base + 226 * a
      pixels[4 * p + 2] = base + 191 * a
      pixels[4 * p + 3] = 255
    }
  return pixels
}
