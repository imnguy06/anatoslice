/** Patient RAS millimetres. Voxel indices point to voxel centres, [0,0,0] at the
 * first voxel of the canonical crop. u is screen right; v is screen down.
 * The normal n increases slice index, not necessarily u cross v. */
export type V = [number, number, number]
export type Grid = { dims: V; spacing: V }
export type Axis = 'axial' | 'coronal' | 'sagittal'
export type Angles = [number, number]
export const axes: Axis[] = ['axial', 'coronal', 'sagittal']
export const identityTilt: Angles = [0, 0]
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const scale = (a: V, x: number): V => [a[0] * x, a[1] * x, a[2] * x]
export const mul = (a: V, b: V): V => [a[0] * b[0], a[1] * b[1], a[2] * b[2]]
export const div = (a: V, b: V): V => [a[0] / b[0], a[1] / b[1], a[2] / b[2]]
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const length = (v: V) => Math.sqrt(dot(v, v))
export const clamp = (t: number, a: number, b: number) => Math.max(a, Math.min(t, b))
export const voxelToWorld = (voxel: V, g: Grid) => mul(voxel, g.spacing)
export const worldToVoxel = (mm: V, g: Grid) => div(mm, g.spacing)
export const bounds = (g: Grid) => mul(sub(g.dims, [1, 1, 1]), g.spacing)
export const midpoint = (g: Grid) => scale(bounds(g), 0.5)
export function relative(point: V, from: Grid, to: Grid): V {
  const a = bounds(from),
    b = bounds(to)
  return point.map((x, i) => (a[i] ? (x * b[i]) / a[i] : b[i] / 2)) as V
}
export const limit = (p: V, g: Grid): V => {
  const b = bounds(g)
  return p.map((x, i) => clamp(x, 0, b[i])) as V
}
export function linearIndex(p: V, g: Grid) {
  const [x, y, z] = worldToVoxel(p, g).map(Math.round)
  const [w, h, d] = g.dims
  return x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d ? -1 : x + w * (y + h * z)
}
export function direction(v: V) {
  return [0, 1, 2]
    .filter((i) => Math.abs(v[i]) > 0.2)
    .sort((a, b) => Math.abs(v[b]) - Math.abs(v[a]))
    .map((i) => (v[i] > 0 ? 'RAS' : 'LPI')[i])
    .join('')
}
function rotate(p: V, axis: V, angle: number) {
  const r = (angle * Math.PI) / 180
  return add(
    add(scale(p, Math.cos(r)), scale(cross(axis, p), Math.sin(r))),
    scale(axis, dot(axis, p) * (1 - Math.cos(r))),
  )
}
const bases: Record<Axis, [V, V, V]> = {
  axial: [
    [-1, 0, 0],
    [0, -1, 0],
    [0, 0, 1],
  ],
  coronal: [
    [-1, 0, 0],
    [0, 0, -1],
    [0, 1, 0],
  ],
  sagittal: [
    [0, -1, 0],
    [0, 0, -1],
    [1, 0, 0],
  ],
}
const span = (d: V, size: V) => Math.abs(d[0]) * size[0] + Math.abs(d[1]) * size[1] + Math.abs(d[2]) * size[2]
export function plane(
  g: Grid,
  point: V,
  axis: Axis,
  angles: Angles = identityTilt,
  quarter = 0,
  flip = false,
) {
  let [u, v, n] = bases[axis]
  if (angles[0]) {
    n = rotate(n, u, angles[0])
    v = rotate(v, u, angles[0])
  }
  if (angles[1]) {
    n = rotate(n, v, angles[1])
    u = rotate(u, v, angles[1])
  }
  for (let i = 0; i < ((quarter % 4) + 4) % 4; i++) [u, v] = [scale(v, -1), u]
  if (flip) u = scale(u, -1)
  const mid = midpoint(g),
    extent = span(n, mid),
    offset = dot(sub(point, mid), n)
  const center = add(mid, scale(n, offset)),
    size = mul(g.dims, g.spacing)
  const step = 1 / length(div(n, g.spacing)),
    count = 1 + Math.round((2 * extent) / step)
  const index = extent ? clamp(Math.round(((offset + extent) / (2 * extent)) * (count - 1)), 0, count - 1) : 0
  return {
    g,
    u,
    v,
    n,
    width: span(u, size),
    height: span(v, size),
    mid,
    center,
    offset,
    extent,
    step,
    index,
    count,
  }
}
export type Plane = ReturnType<typeof plane>
export const project = (pt: V, b: Plane) =>
  [dot(sub(pt, b.center), b.u), dot(sub(pt, b.center), b.v)] as [number, number]
export const unproject = (x: number, y: number, b: Plane): V =>
  add(b.center, add(scale(b.u, x), scale(b.v, y)))
/** Project onto a bounded oblique plane; keep the cursor in the box even at corners. */
export function offsetPoint(p: V, b: Plane, offset: number): V {
  const goal = clamp(offset, -b.extent, b.extent)
  let candidate = limit(add(p, scale(b.n, goal - dot(sub(p, b.mid), b.n))), b.g)
  if (Math.abs(dot(sub(candidate, b.mid), b.n) - goal) < 1e-7) return candidate
  const hi = bounds(b.g)
  const distance = (2 * Math.max(...hi)) / Math.min(...b.n.map(Math.abs).filter((x) => x > 1e-7))
  let l = -distance,
    r = distance
  for (let i = 0; i < 48; i++) {
    const t = (l + r) / 2
    candidate = limit(add(p, scale(b.n, t)), b.g)
    if (dot(sub(candidate, b.mid), b.n) < goal) l = t
    else r = t
  }
  return candidate
}
export const slicePoint = (point: V, b: Plane, i: number) =>
  offsetPoint(point, b, ((2 * clamp(i, 0, b.count - 1)) / Math.max(1, b.count - 1) - 1) * b.extent)
