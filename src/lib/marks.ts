import { length, sub, clamp } from './space'
import type { V } from './space'
import { toScreen } from './reslice'
import type { Frame } from './reslice'
import { intensity, scalar } from './volume'
export type Mark = { key: string; kind: 'hu' | 'measure' | 'arrow' | 'note'; a: V; b: V; text?: string }
export const markKey = (f: Frame) => [f.v.key, f.axis, ...f.tilt, f.b.index].join(':')
export const distance = (a: V, b: V) => length(sub(a, b))
export function paintMarks(canvas: HTMLCanvasElement, dpr: number, f: Frame, marks: Mark[]) {
  const c = canvas.getContext('2d')!
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.lineWidth = 1.7
  c.font = '12px "IBM Plex Mono",monospace'
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  c.save()
  c.shadowBlur = 2
  c.shadowColor = '#000'
  for (const m of marks) {
    if (m.key !== markKey(f)) continue
    const [x, y] = toScreen(m.a, f),
      [a, b] = toScreen(m.b, f)
    let text = m.text || ''
    c.fillStyle = c.strokeStyle = '#5de8c7'
    if (m.kind === 'measure' || m.kind === 'arrow') {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(a, b)
      c.stroke()
      if (m.kind === 'measure') {
        text = distance(m.a, m.b).toFixed(1) + ' mm'
        c.beginPath()
        c.arc(x, y, 3, 0, 2 * Math.PI)
        c.fill()
      } else {
        const angle = Math.atan2(b - y, a - x)
        for (const k of [-0.45, 0.45]) {
          c.beginPath()
          c.moveTo(a, b)
          c.lineTo(a - 12 * Math.cos(angle + k), b - 12 * Math.sin(angle + k))
          c.stroke()
        }
      }
    }
    if (m.kind === 'hu') {
      const value = scalar(f.v, m.b)
      if (!Number.isFinite(value)) continue
      text = intensity(f.v, value) + (f.v.hu ? ' HU' : ' a.u.')
    }
    if (m.kind !== 'arrow') {
      c.beginPath()
      c.arc(a, b, 3, 0, 2 * Math.PI)
      c.fill()
    }
    if (!text) continue
    const width = Math.min(c.measureText(text).width + 14, f.w - 10)
    const ax = clamp(a + 8, 4, f.w - width - 5),
      by = clamp(b - 21, 4, f.h - 27)
    c.fillStyle = '#102c29'
    c.fillRect(ax, by, width, 23)
    c.fillStyle = '#b6fff2'
    c.fillText(text, ax + 7, by + 12, width - 14)
  }
  c.restore()
}
