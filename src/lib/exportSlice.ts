import type { Frame } from './reslice'
import { toScreen } from './reslice'
import { clamp } from './space'
import { downloadBlob, byId } from './references'
import { labelAt } from './volume'
import { axNames, updated } from './catalog'
import { get, shownames } from '../stores/study'
import { volumeCredit } from './pathology'
import { drawOverlay } from './overlay'
import { paintMarks, markKey } from './marks'
import { paintLeaders, noLeaders, type LeaderPage } from './section'

export function exportSlice(scan: HTMLCanvasElement, f: Frame, tags: LeaderPage = noLeaders) {
  const s = get(),
    v = f.v,
    vi = s.lang === 'vi'
  const out = document.createElement('canvas'),
    ctx = out.getContext('2d')!
  const k = Math.min(3, Math.max(1, 960 / f.w))
  out.width = Math.max(1, Math.round(k * f.w))
  const w = out.width,
    h = Math.max(1, Math.round(k * f.h))
  const entry = s.isLocal ? undefined : volumeCredit(v)
  const upstream = entry?.additionalSource ? byId(entry.additionalSource) : undefined
  const lines = entry
    ? [
        entry.author + ' · ' + entry.study + ' · ' + entry.accessed,
        entry.source + ' · ' + entry.derivativeLicense + ' · ' + entry.licenseUrl,
        ...(upstream ? [upstream.author + ' · ' + upstream.url + ' · ' + upstream.license] : []),
        entry.changes[s.lang],
        vi
          ? 'Xuất lát cắt theo góc và cửa sổ đã chọn, kèm lớp hiển thị.'
          : 'Slice exported with the selected plane, window and overlays.',
      ]
    : [vi ? 'Tệp riêng tại máy' : 'Local file']
  if (tags.entries.length)
    lines.push((vi ? 'Chú thích: ' : 'Labels: ') + tags.entries.map((l) => l.id + ' ' + l.name).join(' · '))
  if (entry && s.dataset.transferred?.includes(v.window?.presetId ?? '')) {
    const mask = s.projectLabels && shownames(s) ? volumeCredit(v, true) : undefined
    if (mask && mask.id !== entry.id)
      lines.push(
        vi
          ? 'Nhãn chiếu từ mẫu khác, không phải phân đoạn gốc của chuỗi này. Bờ có thể lệch.'
          : 'Projected from a different template, not a native segmentation. Boundaries can differ.',
        mask.author + ' · ' + mask.study + ' · ' + mask.accessed,
        mask.source + ' · ' + mask.derivativeLicense + ' · ' + mask.licenseUrl,
        mask.changes[s.lang],
      )
    else lines.push(vi ? 'Không có phân đoạn riêng của chuỗi này.' : 'No native mask for this series.')
  }
  lines.push(
    (vi
      ? 'Chỉ dùng học tập, không thay thế chẩn đoán lâm sàng.'
      : 'For study only, not a substitute for clinical diagnosis.') +
      ' · ' +
      updated,
  )
  const captionFont = '14px "Inter Variable",sans-serif'
  ctx.font = captionFont
  const caption: string[] = []
  for (const line of lines) {
    let row = ''
    for (const word of line.split(' ')) {
      const next = row ? row + ' ' + word : word
      if (row && ctx.measureText(next).width > w - 30) {
        caption.push(row)
        row = word
      } else row = next
    }
    caption.push(row)
  }
  out.height = h + 64 + caption.length * 20
  ctx.fillStyle = '#101418'
  ctx.fillRect(0, 0, w, out.height)
  const overlay = document.createElement('canvas')
  drawOverlay(overlay, k, f)
  paintLeaders(overlay.getContext('2d')!, tags, f.selected, 0)
  paintMarks(overlay, k, f, s.marks)
  ctx.drawImage(scan, 0, 42, w, h)
  ctx.drawImage(overlay, 0, 42, w, h)
  const title =
    'AnatoSlice   /   ' +
    v.modality +
    ' · ' +
    axNames[f.axis][s.lang] +
    '  ' +
    (f.b.index + 1) +
    ' / ' +
    f.b.count +
    '   ·   U ' +
    f.tilt[0] +
    '°   V ' +
    f.tilt[1] +
    '°'
  ctx.fillStyle = '#e6eceb'
  ctx.font = '600 17px "Inter Variable",sans-serif'
  ctx.fillText(title, 15, 27, w - 30)
  const item = s.items.find((i) => i.id === f.selected)
  if (
    shownames(s) &&
    item &&
    !tags.entries.some((x) => x.id === item.id) &&
    f.selected === labelAt(v, f.point)
  ) {
    const name = item[s.lang] + (item.latin ? '  /  ' + item.latin : '')
    const xy = toScreen(f.point, f),
      x = xy[0] * k,
      y = xy[1] * k + 42
    if (x >= 0 && x <= w && y >= 42 && y <= h + 42) {
      const dw = Math.min(w - 22, ctx.measureText(name).width + 22)
      const annotations = s.marks.filter((m) => m.key === markKey(f)).map((m) => toScreen(m.b, f))
      const positions = [
        [x + 44, y - 81],
        [x - dw - 44, y - 81],
        [x + 44, y + 52],
        [x - dw - 44, y + 52],
        [x + 44, y - 144],
      ].map(([a, b]) => [clamp(a, 10, w - dw - 10), clamp(b, 56, h - 8)])
      const [a, b] =
        positions.find(([a, b]) =>
          annotations.every(
            ([xx, yy]) =>
              xx * k > a + dw + 10 ||
              xx * k + 165 * k < a ||
              yy * k + 45 < b ||
              yy * k + 42 - 24 * k > b + 32,
          ),
        ) ?? positions[0]
      ctx.strokeStyle = '#92f2df'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(a + 7, b + 16)
      ctx.stroke()
      ctx.fillStyle = '#0c2824'
      ctx.fillRect(a, b, dw, 32)
      ctx.strokeRect(a, b, dw, 32)
      ctx.fillStyle = '#bef3e8'
      ctx.fillText(name, a + 11, b + 22, dw - 20)
    }
  }
  ctx.fillStyle = '#b8c7ca'
  ctx.font = captionFont
  caption.forEach((row, i) => ctx.fillText(row, 15, h + 67 + i * 20, w - 30))
  out.toBlob((blob) => {
    if (blob) downloadBlob(blob, 'AnatoSlice-' + f.axis + '-' + (f.b.index + 1) + '.png')
  }, 'image/png')
}
