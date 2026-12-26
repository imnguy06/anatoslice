import { direction, scale } from './space'
import { toScreen } from './reslice'
import type { Frame } from './reslice'
import { intensity, scalar } from './volume'
export function drawOverlay(canvas: HTMLCanvasElement, dpr: number, f: Frame) {
  const c = canvas.getContext('2d')!,
    { w, h, b } = f
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.clearRect(0, 0, w, h)
  const mono = '"IBM Plex Mono",monospace',
    small = w < 330 || h < 280
  const inset = small ? 9 : 15,
    lh = small ? 14 : 17
  const [x, y] = toScreen(f.point, f)
  if (f.showCross) {
    c.strokeStyle = 'rgba(57,211,185,.68)'
    c.lineWidth = 1
    const tx = Math.floor(x) + 0.5,
      ty = Math.floor(y) + 0.5
    c.beginPath()
    const left = Math.max(inset + 17, f.origin[0] - (b.width * f.px) / 2),
      right = Math.min(w - inset - 17, f.origin[0] + (b.width * f.px) / 2)
    const top = Math.max(inset + 17, f.origin[1] - (b.height * f.px) / 2),
      bottom = Math.min(h - inset - 17, f.origin[1] + (b.height * f.px) / 2)
    if (tx > left && tx < right) {
      c.moveTo(tx, top)
      c.lineTo(tx, Math.max(top, Math.min(bottom, ty - 8)))
      c.moveTo(tx, Math.min(bottom, Math.max(top, ty + 8)))
      c.lineTo(tx, bottom)
    }
    if (ty > top && ty < bottom) {
      c.moveTo(left, ty)
      c.lineTo(Math.max(left, Math.min(right, tx - 8)), ty)
      c.moveTo(Math.min(right, Math.max(left, tx + 8)), ty)
      c.lineTo(right, ty)
    }
    c.stroke()
    c.strokeStyle = '#7ff6d9'
    c.beginPath()
    c.arc(x, y, 3, 0, 2 * Math.PI)
    c.stroke()
  }
  const write = (
    text: string,
    xx: number,
    yy: number,
    alignment: CanvasTextAlign = 'left',
    bright = false,
  ) => {
    c.textAlign = alignment
    c.textBaseline = 'middle'
    c.lineWidth = 3
    c.lineJoin = 'round'
    c.strokeStyle = '#050809c9'
    c.strokeText(text, xx, yy)
    c.fillStyle = bright ? '#e2f9f4' : '#c1cbd1'
    c.fillText(text, xx, yy)
  }
  c.font = (small ? '11px ' : '12px ') + mono
  const num = b.index + 1,
    raw = scalar(f.v, f.point)
  const compact = w < 325
  write(f.v.modality + '  ' + num + ' / ' + b.count, inset, inset + 5, 'left', true)
  if (!small) write((b.offset + b.extent).toFixed(1) + ' mm', inset, inset + 5 + lh)
  const wl = (n: number) => (f.v.signalScale ? (n * f.v.signalScale).toFixed(1) : Math.round(n))
  write('W ' + wl(f.ww) + '  L ' + wl(f.wl), w - inset, inset + 5 + (compact ? lh : 0), 'right')
  if (!small) write('×' + f.zoom.toFixed(2), w - inset, inset + 5 + lh, 'right')
  if (Number.isFinite(raw)) write(intensity(f.v, raw) + (f.v.hu ? ' HU' : ' a.u.'), inset, h - inset - 5)
  if (!small) {
    const span = [100, 50, 20, 10, 5, 2, 1].find((m) => m * f.px < w * 0.205) ?? 1
    const x2 = w - inset,
      x1 = x2 - span * f.px,
      y = h - inset - 2
    c.beginPath()
    c.moveTo(x1, y - 4)
    c.lineTo(x1, y + 2)
    c.moveTo(x1, y)
    c.lineTo(x2, y)
    c.lineTo(x2, y - 4)
    c.lineTo(x2, y + 2)
    c.strokeStyle = '#b3c5ca'
    c.lineWidth = 1
    c.stroke()
    write(span + ' mm', (x1 + x2) / 2, y - 13, 'center')
  }
  c.font = '600 ' + (small ? '12px ' : '13px ') + '"Inter Variable",sans-serif'
  write(direction(scale(b.u, -1)), inset, h / 2, 'center', true)
  write(direction(b.u), w - inset, h / 2, 'center', true)
  write(direction(scale(b.v, -1)), w / 2, inset + 5 + (compact ? 2 * lh : 0), 'center', true)
  write(direction(b.v), w / 2, h - inset - 5 - (w < 200 ? lh : 0), 'center', true)
}
