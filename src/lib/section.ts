import type { Structure, Lang, SliceLayer } from './catalog'
import { div, length, unproject, clamp } from './space'
import type { Plane, V } from './space'
import type { Volume } from './volume'
import { labelAt } from './volume'
import { toScreen } from './reslice'
import type { Frame, XY } from './reslice'

export type Anchor = { id: number; count: number; point: V }
export type Section = {
  width: number
  height: number
  pixels: Uint8Array
  depth: Uint16Array
  anchors: Anchor[]
  b: Plane
}
const sections = new WeakMap<Uint8Array, Map<string, Section>>()
const fromSample = (b: Plane, i: number, w: number, h: number): V =>
  unproject((((i % w) + 0.5) / w - 0.5) * b.width, ((Math.floor(i / w) + 0.5) / h - 0.5) * b.height, b)

/** Identical physical basis to CT/MR rendering (including oblique, flip,
 * rotation and anisotropy). Never use a 3D bounding box as slice membership.
 * Crosshair motion within a plane and W/L/zoom do not resample the mask. */
export function section(v: Volume, b: Plane): Section {
  const key = [...b.u, ...b.v, ...b.n, b.offset].map((n) => n.toFixed(7)).join(':')
  let cache = sections.get(v.labels)
  if (!cache) {
    cache = new Map()
    sections.set(v.labels, cache)
  }
  const hit = cache.get(key)
  if (hit) return hit
  const oblique = b.n.some((x) => Math.abs(x) > 1e-8 && Math.abs(x) < 0.99999999)
  const resolution = oblique ? 1.45 : 1
  const w = Math.max(1, Math.round(b.width * length(div(b.u, v.spacing)) * resolution))
  const h = Math.max(1, Math.round(b.height * length(div(b.v, v.spacing)) * resolution))
  const pixels = new Uint8Array(w * h),
    depth = new Uint16Array(w * h)
  const [nx, ny, nz] = v.dims
  const u = div(b.u, v.spacing),
    down = div(b.v, v.spacing),
    c = div(b.center, v.spacing)
  const count = new Uint32Array(256),
    best = new Int32Array(256).fill(-1)
  const step = b.width / w
  for (let row = 0, i = 0; row < h; row++) {
    const y = ((row + 0.5) / h - 0.5) * b.height
    const x0 = c[0] + y * down[0],
      y0 = c[1] + y * down[1],
      z0 = c[2] + y * down[2]
    for (let col = 0; col < w; col++, i++) {
      const x = (col + 0.5) * step - b.width * 0.5
      const a = Math.round(x0 + x * u[0]),
        d = Math.round(y0 + x * u[1]),
        e = Math.round(z0 + x * u[2])
      if (a < 0 || a >= nx || d < 0 || d >= ny || e < 0 || e >= nz) continue
      const id = v.labels[a + nx * (d + ny * e)]
      if (!id) continue
      pixels[i] = id
      count[id]++
      const left = col && pixels[i - 1] === id ? depth[i - 1] : 0
      const top = row && pixels[i - w] === id ? depth[i - w] : 0
      depth[i] = 1 + Math.min(left, top)
    }
  }
  // Two-pass Manhattan distance within EACH label. A centroid can sit in
  // air, in an adjacent vessel, or between two disconnected kidney poles.
  for (let i = w * h - 1; i >= 0; i--) {
    const id = pixels[i]
    if (!id) continue
    const right = (i + 1) % w && pixels[i + 1] === id ? depth[i + 1] : 0
    const bottom = pixels[i + w] === id ? depth[i + w] : 0
    const distance = (depth[i] = Math.min(depth[i], right + 1, bottom + 1))
    if (best[id] === -1 || distance > depth[best[id]]) best[id] = i
  }
  const anchors: Anchor[] = []
  for (let id = 1; id < 256; id++)
    if (count[id]) {
      let point = fromSample(b, best[id], w, h)
      if (labelAt(v, point) !== id) {
        const alt = pixels.findIndex((n, i) => n === id && labelAt(v, fromSample(b, i, w, h)) === id)
        if (alt < 0) continue
        point = fromSample(b, alt, w, h)
      }
      anchors.push({ id, count: count[id], point })
    }
  const result = { b, width: w, height: h, pixels, depth, anchors }
  if (cache.size >= 6) cache.delete(cache.keys().next().value!)
  cache.set(key, result)
  return result
}

export type MaskStyle = { mode: SliceLayer; opacity: number; lut: Uint8Array<ArrayBuffer>; dim: boolean }
export function maskStyle(
  items: Structure[],
  hidden: number[],
  alpha: Record<string, number>,
  exclude: string[],
  mode: SliceLayer,
  opacity: number,
  dim: boolean,
): MaskStyle {
  const lut = new Uint8Array(1024)
  for (const s of items) {
    if (hidden.includes(s.id) || alpha[s.group] === 0 || exclude.includes(s.category ?? '')) continue
    const n = parseInt(s.color.slice(1), 16)
    lut.set([n >> 16, (n >> 8) & 255, n & 255, 255], 4 * s.id)
  }
  return { mode, opacity, lut, dim }
}
export const visibleMask = (style: MaskStyle, id: number) => style.lut[4 * id + 3] > 0

function inViewport(a: Anchor, m: Section, f: Frame) {
  const [x, y] = toScreen(a.point, f)
  if (x >= 3 && x < f.w - 3 && y >= 4 && y < f.h - 4) return a.point
  // When zooming, move the leader to a visible part of the SAME label.
  const { width: w, height: h, pixels, depth, b } = m
  const du = (b.width * f.px) / w,
    dv = (b.height * f.px) / h
  const ox = f.origin[0] - (du * (w - 1)) / 2,
    oy = f.origin[1] - (dv * (h - 1)) / 2
  const left = Math.max(0, Math.ceil((3 - ox) / du)),
    right = Math.min(w - 1, Math.floor((f.w - 3 - ox) / du))
  const top = Math.max(0, Math.ceil((3 - oy) / dv)),
    bottom = Math.min(h - 1, Math.floor((f.h - 3 - oy) / dv))
  let best = -1
  for (let row = top; row <= bottom; row++)
    for (let i = row * w + left; i <= row * w + right; i++)
      if (pixels[i] === a.id && (best < 0 || depth[i] > depth[best])) best = i
  if (best < 0) return
  const p = fromSample(b, best, w, h)
  if (labelAt(f.v, p) === a.id) return p
}
export type Callout = { id: number; name: string; target: XY; point: V; color: string }
export type Leader = Callout & {
  right: boolean
  y: number
  width: number
  x: number
  height: number
  lines: string[]
}
export type LeaderPage = { entries: Leader[]; pages: number; page: number; count: number }
export const noLeaders: LeaderPage = { entries: [], pages: 1, page: 0, count: 0 }
const font = '550 12px "Inter Variable",sans-serif'
let context: CanvasRenderingContext2D | null
function textWidth(text: string) {
  if (!context && typeof document !== 'undefined') {
    context = document.createElement('canvas').getContext('2d')
    if (context) context.font = font
  }
  return context?.measureText(text).width ?? text.length * 6.5
}
function wrap(text: string, width: number) {
  const lines: string[] = []
  for (let word of text.split(' ')) {
    const last = lines.length - 1
    if (last >= 0 && textWidth(lines[last] + ' ' + word) <= width) lines[last] += ' ' + word
    else {
      // Split an unusually long word only in very narrow MPR panels.
      while (textWidth(word) > width * 1.16 && word.length > 1) {
        let n = 1
        while (n < word.length && textWidth(word.slice(0, n + 1)) <= width) n++
        lines.push(word.slice(0, n))
        word = word.slice(n)
      }
      lines.push(word)
    }
  }
  return lines
}
// Spacing is solved in CSS pixels, not mm. Keep the orientation marks clear.
// Excessively dense views paginate instead of obscuring or dropping labels.
export function leaderPage(
  f: Frame,
  items: Structure[],
  lang: Lang,
  style: MaskStyle,
  which = 0,
): LeaderPage {
  if (f.w < 120 || f.h < 110 || !f.v.labels.length || !f.px) return noLeaders
  const m = section(f.v, f.b)
  const candidates: Callout[] = []
  for (const a of m.anchors) {
    if (!visibleMask(style, a.id)) continue
    const s = items.find((x) => x.id === a.id)
    if (!s) continue
    const point = inViewport(a, m, f)
    if (!point) continue
    const name = s[lang]
    candidates.push({ id: a.id, name, target: toScreen(point, f), point, color: s.color })
  }
  return arrangeLeaders(f, candidates, which)
}

export function arrangeLeaders(f: { w: number; h: number }, candidates: Callout[], which = 0): LeaderPage {
  if (!candidates.length || f.w < 120 || f.h < 110) return noLeaders
  const maxWidth = Math.round(clamp(0.268 * f.w, 48, 172))
  const dense = f.h < 350 || f.w < 310
  const margin = dense ? 36 : 50,
    half = f.h / 2
  const room = Math.max(19, half - margin - 12)
  const total = candidates.length
  const batches: Leader[][] = [[]]
  for (const [index, side] of [
    candidates.filter((a) => a.target[0] <= f.w / 2),
    candidates.filter((a) => a.target[0] > f.w / 2),
  ].entries()) {
    side.sort((a, b) => a.target[1] - b.target[1])
    const right = !!index
    const queue = side.map((row) => {
      let lines = wrap(row.name, maxWidth - 12)
      if (6 + lines.length * 13 > room) lines = ['#' + row.id]
      return { ...row, lines, height: 6 + lines.length * 13 }
    })
    for (let n = 0; queue.length; n++) {
      const rows: typeof queue = []
      let used = 0
      while (queue.length && used + queue[0].height <= room) {
        // Keep labels near their targets unless the lower band would overflow.
        if (
          n % 2 === 0 &&
          queue[0].target[1] > half &&
          queue.reduce((sum, r) => sum + 2 + r.height, -2) <= room
        )
          break
        const a = queue.shift()!
        rows.push(a)
        used += a.height + 2
      }
      if (!rows.length) continue
      const k = n % 2
      const entries = batches[n >> 1] ?? (batches[n >> 1] = [])
      used -= 2 * rows.length
      const space = Math.max(2, Math.min(7, (room - used) / (rows.length + 1)))
      const boundary = k ? half + 12 : margin,
        end = boundary + room
      let prev = boundary,
        leftSpace = used + (rows.length - 1) * space
      rows.forEach((row) => {
        const height = row.height,
          width = Math.min(maxWidth, Math.ceil(Math.max(...row.lines.map(textWidth))) + 12)
        const compressed = f.w < 520 && f.h > f.w * 1.12
        const aim = compressed ? (k ? end - leftSpace : prev) : row.target[1] - height / 2
        const y = clamp(aim, prev, end - leftSpace)
        entries.push({ ...row, x: right ? f.w - 5 - width : 5, y: y + height / 2, right, width })
        prev = y + height + space
        leftSpace -= height + space
      })
    }
  }
  const pages = batches.length,
    page = clamp(which, 0, pages - 1)
  return { entries: batches[page], pages, page, count: total }
}
export function leaderAt([x, y]: XY, view: LeaderPage) {
  return view.entries.find((l) => x >= l.x && x <= l.x + l.width && Math.abs(y - l.y) <= l.height / 2 + 1)
}
export function paintLeaders(
  c: CanvasRenderingContext2D,
  view: LeaderPage,
  selected: number,
  hovered: number,
) {
  c.save()
  c.font = font
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  c.lineJoin = 'round'
  const active = (l: Leader) => l.id === selected || l.id === hovered
  const rows = view.entries.slice().sort((a, b) => +active(a) - +active(b))
  for (const l of rows) {
    const [x, y] = l.target,
      end = l.right ? l.x : l.x + l.width,
      hot = active(l)
    const color = hot ? '#78f4de' : '#c8d3d7'
    c.beginPath()
    c.moveTo(end, l.y)
    c.lineTo(end + (l.right ? -7 : 7), l.y)
    c.lineTo(x, y)
    c.lineWidth = hot ? 3.3 : 2.35
    c.strokeStyle = '#080c0ec4'
    c.stroke()
    c.lineWidth = hot ? 1.7 : 0.9
    c.strokeStyle = hot ? color : '#e4edf1af'
    c.stroke()
    c.beginPath()
    c.arc(x, y, hot ? 3.4 : 2.35, 0, 2 * Math.PI)
    c.fillStyle = hot ? color : l.color
    c.fill()
    c.strokeStyle = '#0c161a'
    c.lineWidth = 1.2
    c.stroke()
  }
  for (const l of rows) {
    const y = l.y - l.height / 2,
      hot = active(l)
    c.fillStyle = hot ? '#0b372f' : '#0e1418f5'
    c.fillRect(l.x, y, l.width, l.height)
    c.fillStyle = hot ? '#60e2c8' : l.color
    c.fillRect(l.x + (l.right ? 0 : l.width - 2), y, 2, l.height)
    c.fillStyle = hot ? '#aaffed' : '#f3f6f8'
    for (let j = 0; j < l.lines.length; j++) {
      const line = l.lines[j]
      c.fillText(line, l.x + 6, l.y + (j - (l.lines.length - 1) / 2) * 13 + 0.5, l.width - 12)
    }
  }
  c.restore()
}
