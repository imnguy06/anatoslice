import type { Frame } from './reslice'
import type { Volume } from './volume'
import { clamp } from './space'

/** Only select the CPU renderer when WebGL2 is unavailable or emulated.
 * Do not store or transmit adapter identifiers. */
export function software() {
  if (typeof document === 'undefined') return false
  const gl = document.createElement('canvas').getContext('webgl2')
  if (!gl) return true
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  const fallback =
    !!ext &&
    /swiftshader|llvmpipe|software rasterizer|softpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return fallback
}
export function fastSlice(canvas: HTMLCanvasElement, v: Volume) {
  const c = canvas.getContext('2d', { alpha: false })!
  let image: ImageData, mask: Uint8Array
  const img = v.image.values,
    labels = v.labels
  const [nx, ny, nz] = v.image.dims,
    [mx, my] = v.dims
  const nxy = nx * ny
  const [sx, sy, sz] = v.image.spacing,
    [ax, ay, az] = v.spacing
  let last: Frame | undefined,
    idle = 0
  const render = (f: Frame, refine = false) => {
    clearTimeout(idle)
    const { b, px, origin } = f
    const quick = !refine && last && last.v === f.v && (last.b.index !== b.index || last.tilt !== f.tilt)
    last = f
    const k = Math.min(1, 650 / f.w, Math.sqrt((quick ? 92000 : 355000) / (f.w * f.h)))
    const w = Math.max(1, Math.round(k * f.w)),
      h = Math.max(1, Math.round(k * f.h))
    if (!image || w !== canvas.width || h !== canvas.height) {
      canvas.width = w
      canvas.height = h
      image = c.createImageData(w, h)
      mask = new Uint8Array(w * h)
    }
    const data = image.data
    const { center, u, v: down } = b
    const dx = f.w / (w * px),
      dy = f.h / (h * px)
    const width = 255 / f.ww,
      level = 127.5 - f.wl * width
    const style = f.style
    const paint =
      (style ? style.mode !== 'off' && style.opacity > 0 : f.selected || f.hovered) && labels.length > 0
    const ox = 0.5 * dx - origin[0] / px,
      oy = 0.5 * dy - origin[1] / px
    const xx = u[0] * dx,
      yy = u[1] * dx,
      zz = u[2] * dx
    let j = 0
    for (let row = 0; row < h; row++) {
      const t = oy + row * dy
      let rx = center[0] + u[0] * ox + t * down[0],
        ry = center[1] + u[1] * ox + t * down[1],
        rz = center[2] + u[2] * ox + t * down[2]
      for (let col = 0; col < w; col++, j++, rx += xx, ry += yy, rz += zz) {
        const x = rx / sx,
          y = ry / sy,
          z = rz / sz
        const i = j * 4
        data[i + 3] = 255
        if (x < -0.5 || y < -0.5 || z < -0.5 || x >= nx - 0.5 || y >= ny - 0.5 || z >= nz - 0.5) {
          data[i] = 5
          data[i + 1] = 6
          data[i + 2] = 7
          mask[j] = 0
          continue
        }
        const ix = x | 0,
          iy = y | 0,
          iz = z | 0
        const a = ix + iy * nx + iz * nxy
        const px = ix + 1 === nx ? 0 : 1,
          py = iy + 1 === ny ? 0 : nx,
          pz = iz + 1 === nz ? 0 : nxy
        const dx1 = Math.max(0, x - ix),
          dy1 = Math.max(0, y - iy),
          dz1 = Math.max(0, z - iz)
        const sample =
          ((1 - dx1) * img[a] + dx1 * img[a + px]) * (1 - dy1) +
          ((1 - dx1) * img[a + py] + dx1 * img[a + py + px]) * dy1
        const upper =
          ((1 - dx1) * img[a + pz] + dx1 * img[a + pz + px]) * (1 - dy1) +
          ((1 - dx1) * img[a + pz + py] + dx1 * img[a + pz + py + px]) * dy1
        const scalar = clamp((sample + dz1 * (upper - sample)) * width + level, 0, 255)
        data[i] = data[i + 1] = data[i + 2] = f.invert ? 255 - scalar : scalar
        if (paint) {
          const vx = Math.round(rx / ax),
            vy = Math.round(ry / ay),
            vz = Math.round(rz / az)
          mask[j] =
            vx < 0 || vx >= mx || vy < 0 || vy >= my || vz < 0 || vz >= v.dims[2]
              ? 0
              : labels[vx + mx * (vy + my * vz)]
        }
      }
    }
    if (paint) {
      const d = Math.ceil(1.2 * k)
      for (let i = 0; i < mask.length; i++) {
        const id = mask[i]
        const active = id === f.hovered || id === f.selected
        if (id === 0 || (style ? !style.lut[4 * id + 3] : !active)) continue
        const span = style ? (active ? Math.max(1, Math.round(2 * k)) : 1) : d
        const edge =
          mask[i - span] !== id ||
          mask[i + span] !== id ||
          mask[i - w * span] !== id ||
          mask[i + w * span] !== id
        if (style) {
          if (!edge && style.mode !== 'fill') continue
          const opacity =
            style.opacity * (edge ? 1 : active ? 0.54 : 0.38) * (style.dim && !active ? 0.38 : 1)
          const gray = data[4 * i],
            base = gray * (1 - opacity)
          const dark = edge && gray > 163,
            hot = id === f.hovered
          data[4 * i] = base + opacity * (active ? (dark ? 10 : hot ? 242 : 69) : style.lut[id * 4])
          data[4 * i + 1] = base + opacity * (active ? (dark ? 176 : hot ? 255 : 252) : style.lut[id * 4 + 1])
          data[4 * i + 2] = base + opacity * (active ? (dark ? 150 : hot ? 240 : 209) : style.lut[id * 4 + 2])
          continue
        }
        const alpha = edge ? 0.96 : id === f.hovered ? 0.32 : 0.18
        const base = data[i * 4] * (1 - alpha)
        data[4 * i] = base + alpha * 42
        data[4 * i + 1] = base + alpha * 217
        data[4 * i + 2] = base + alpha * 188
      }
    }
    c.putImageData(image, 0, 0)
    if (quick) idle = window.setTimeout(() => render(f, true), 125)
  }
  return {
    render: (f: Frame) => render(f),
    dispose() {
      clearTimeout(idle)
      canvas.width = 1
      canvas.height = 1
    },
  }
}
