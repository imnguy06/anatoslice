import type { OrthographicCamera } from 'three'
import type { Part } from './mesh'
import { dot, sub, add, scale, clamp } from './space'
import type { V, Plane } from './space'
import type { Volume } from './volume'
import type { Study } from '../stores/study'

/** CPU fallback for devices running WebGL in software. The triangle soup is
 * rasterised only on camera changes. Keep a bounded number of surfaces per
 * ray with patient-space depths. A moving plane still discards actual
 * fragments and fills its cap from the full segmentation volume. */
const layers = 7
export function makeDepth(width: number, height: number) {
  const size = width * height
  return {
    width,
    height,
    stride: 1,
    z: new Float32Array(size * layers),
    labels: new Uint8Array(size * layers),
    shade: new Uint8Array(size * layers),
    hit: new Uint8Array(size),
    hitDepth: new Float32Array(size),
    inPlane: new Uint8Array(size),
    origin: [0, 0, 0] as V,
    r: [0, 0, 0] as V,
    d: [0, 0, 0] as V,
    dir: [0, 0, 0] as V,
  }
}
export type Buffer3 = ReturnType<typeof makeDepth>
export function raster(buf: Buffer3, camera: OrthographicCamera, parts: Part[]) {
  const { width: w, height: h, z, labels, shade } = buf
  const m = camera.matrixWorld.elements
  const dx = (camera.right - camera.left) / (camera.zoom * w),
    dy = (camera.top - camera.bottom) / (camera.zoom * h)
  const xdir = [m[0], m[1], m[2]] as V,
    ydir = [-m[4], -m[5], -m[6]] as V
  const dir = (buf.dir = [-m[8], -m[9], -m[10]] as V)
  const right = (buf.r = scale(xdir, dx)),
    down = (buf.d = scale(ydir, dy))
  const origin = (buf.origin = add(
    camera.position.toArray(),
    add(scale(right, (1 - w) * 0.5), scale(down, (1 - h) * 0.5)),
  ))
  z.fill(Infinity)
  labels.fill(0)
  for (const obj of parts) {
    const geom = obj.geometry,
      id = obj.id
    const pos = geom.getAttribute('position').array,
      norm = geom.getAttribute('normal').array
    const idx = geom.index!.array
    const vv = new Float32Array((pos.length / 3) * 4)
    for (let i = 0, k = 0; i < pos.length; i += 3, k += 4) {
      const x = pos[i] - origin[0],
        y = pos[i + 1] - origin[1],
        s = pos[i + 2] - origin[2]
      vv[k] = (x * xdir[0] + y * xdir[1] + s * xdir[2]) / dx
      vv[k + 1] = (x * ydir[0] + y * ydir[1] + s * ydir[2]) / dy
      vv[k + 2] = x * dir[0] + y * dir[1] + s * dir[2]
      const a = norm[i],
        b = norm[i + 1],
        c = norm[i + 2]
      const key = Math.max(0, a * 0.31 + b * 0.62 + c * 0.72)
      const facing = Math.max(0, -(a * dir[0] + b * dir[1] + c * dir[2]))
      const light =
        0.42 + 0.51 * key + 0.13 * facing + 0.11 * Math.max(0, -a * 0.8 + b * 0.4) + 0.11 * Math.max(0, c)
      vv[k + 3] = clamp(190 * light, 0, 255)
    }
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 4,
        b = idx[i + 1] * 4,
        c = idx[i + 2] * 4
      const x = vv[a],
        y = vv[a + 1],
        z0 = vv[a + 2],
        s = vv[a + 3]
      const ux = vv[b] - x,
        uy = vv[b + 1] - y,
        vx = vv[c] - x,
        vy = vv[c + 1] - y
      const det = ux * vy - uy * vx
      if (det >= -1e-8) continue
      const x0 = Math.max(0, Math.ceil(Math.min(x, vv[b], vv[c]))),
        x1 = Math.min(w - 1, Math.floor(Math.max(x, vv[b], vv[c])))
      const y0 = Math.max(0, Math.ceil(Math.min(y, vv[b + 1], vv[c + 1]))),
        y1 = Math.min(h - 1, Math.floor(Math.max(y, vv[b + 1], vv[c + 1])))
      if (x0 > x1 || y0 > y1) continue
      const uz = vv[b + 2] - z0,
        vz = vv[c + 2] - z0,
        us = vv[b + 3] - s,
        vs = vv[c + 3] - s
      for (let row = y0; row <= y1; row++) {
        const yb = row - y
        for (let col = x0; col <= x1; col++) {
          const xb = col - x
          const u = (xb * vy - yb * vx) / det,
            v = (yb * ux - xb * uy) / det
          if (u < 0 || v < 0 || u + v > 1) continue
          const depth = z0 + u * uz + v * vz
          const off = (row * w + col) * layers,
            tail = off + layers - 1
          if (depth >= z[tail]) continue
          let k = tail
          for (; k > off && depth < z[k - 1]; k--) {
            z[k] = z[k - 1]
            labels[k] = labels[k - 1]
            shade[k] = shade[k - 1]
          }
          z[k] = depth
          labels[k] = id
          shade[k] = s + u * us + v * vs
        }
      }
    }
  }
}

export function depthPick(buf: Buffer3, rx: number, ry: number) {
  const quant = (x: number, n: number) => Math.floor(clamp(x * n, 0, n - 1) / buf.stride) * buf.stride
  const x = quant(rx, buf.width),
    y = quant(ry, buf.height),
    i = x + y * buf.width
  const p = add(buf.origin, add(scale(buf.r, x), add(scale(buf.d, y), scale(buf.dir, buf.hitDepth[i]))))
  return { id: buf.hit[i], p, inPlane: !!buf.inPlane[i], frontCap: buf.inPlane[i] === 2 }
}

export function compose(buf: Buffer3, image: ImageData, v: Volume, b: Plane, state: Study, stride = 1) {
  const { width: w, height: h, origin: o, r, d, dir, labels, z, shade, hit, hitDepth, inPlane } = buf
  const output = image.data
  const dim =
    state.lock &&
    state.selected &&
    state.labels &&
    (state.mode === 'explore' || state.mode === 'check') &&
    !state.hidden.includes(state.selected)
  const cr = new Float32Array(256),
    cg = new Float32Array(256),
    cb = new Float32Array(256),
    alpha = new Float32Array(256)
  for (const e of state.items) {
    const id = e.id,
      color = parseInt(e.color.slice(1), 16),
      hot = id === state.hovered
    cr[id] = hot ? 83 : color >> 16
    cg[id] = hot ? 220 : (color >> 8) & 255
    cb[id] = hot ? 196 : color & 255
    const a = state.hidden.includes(id) ? 0 : (state.alpha[e.group] ?? 1)
    alpha[id] = a && (id === state.selected || hot) ? 1 : a * (dim ? 0.54 : 1)
  }
  const nx = v.dims[0],
    ny = v.dims[1],
    nz = v.dims[2],
    [sx, sy, sz] = v.spacing
  const nr = dot(b.n, r),
    nd = dot(b.n, d),
    nzRay = dot(b.n, dir)
  const no = dot(b.n, sub(o, b.center))
  const side = state.cutSide,
    cut = state.clip === 'cut',
    intact = state.clip === 'solid'
  const see = state.planeVisible && Math.abs(nzRay) > 1e-6
  const glass = state.clip === 'context'
  buf.stride = stride
  let j = 0
  for (let y = 0; y < h; y += stride) {
    const ry = o[0] + d[0] * y,
      sy0 = o[1] + d[1] * y,
      ty = o[2] + d[2] * y
    for (let x = 0; x < w; x += stride, j += 4) {
      const i = y * w + x,
        offset = i * layers
      let red = 0,
        green = 0,
        blue = 0,
        k = 1
      hit[i] = 0
      inPlane[i] = 0
      const n0 = no + nr * x + nd * y
      let cap = Infinity,
        capId = 0,
        g = 0.15
      if (see) {
        const t = -n0 / nzRay
        const a = ry + r[0] * x + t * dir[0],
          q = sy0 + r[1] * x + t * dir[1],
          c = ty + r[2] * x + t * dir[2]
        const xx = Math.round(a / sx),
          yy = Math.round(q / sy),
          zz = Math.round(c / sz)
        if (xx >= 0 && yy >= 0 && zz >= 0 && xx < nx && yy < ny && zz < nz) {
          inPlane[i] = 1
          cap = t
          capId = intact ? 0 : v.labels[xx + nx * (yy + ny * zz)]
          if (
            (Math.abs(a / 27 - Math.round(a / 27)) < 0.017 && Math.abs(b.n[0]) < 0.99) ||
            (Math.abs(q / 27 - Math.round(q / 27)) < 0.017 && Math.abs(b.n[1]) < 0.99) ||
            (Math.abs(c / 27 - Math.round(c / 27)) < 0.017 && Math.abs(b.n[2]) < 0.99)
          )
            g = 0.26
        }
      }
      for (let l = offset; l <= offset + layers; l++) {
        const depth = l < offset + layers ? z[l] : Infinity
        if (cap !== Infinity && cap <= depth) {
          const a = alpha[capId]
          if (!hit[i]) {
            hitDepth[i] = cap
            inPlane[i] = 2
          }
          if (a) {
            red += cr[capId] * k * a
            green += cg[capId] * k * a
            blue += cb[capId] * k * a
            k *= 1 - a
            if (!hit[i]) {
              hit[i] = capId
              hitDepth[i] = cap
            }
          } else {
            red += 23 * k * g
            green += 191 * k * g
            blue += 166 * k * g
            k *= 1 - g
          }
          cap = Infinity
        }
        if (depth === Infinity || k < 0.008) break
        const id = labels[l],
          removed = (n0 + nzRay * depth) * side < 0
        if (!alpha[id] || (cut && removed)) continue
        const active = id === state.selected || id === state.hovered
        const opacity = alpha[id] * (removed && glass && !active ? 0.58 : 1)
        const f = (k * opacity * shade[l]) / 190
        red += cr[id] * f
        green += cg[id] * f
        blue += cb[id] * f
        if (active) {
          red += 32 * f
          green += 14 * f
          blue += 12 * f
        }
        if (!hit[i] || (alpha[hit[i]] < 0.5 && opacity > 0.5)) {
          hit[i] = id
          hitDepth[i] = depth
        }
        k *= 1 - opacity
      }
      output[j] = red + 16 * k
      output[j + 1] = green + 20 * k
      output[j + 2] = blue + 23 * k
      output[j + 3] = 255
    }
  }
}
