import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Image as ImageIcon, Minus, Plus, Scan, Link2, RefreshCcw } from 'lucide-react'
import { change, get, useStudy, useText, isBlind } from '../../stores/study'
import { toggleComparison, openDisease } from '../../stores/pathology'
import { credit, disease, pathWarning, type Disease } from '../../lib/pathology'
import { asset } from '../../lib/catalog'
import { clamp, type Axis } from '../../lib/space'
import type { Volume } from '../../lib/volume'
import type { XY } from '../../lib/reslice'
import { Button, PaneTitle } from '../ui'
import SliceViewer, { useSize } from '../SliceViewer'

const zoomTo = (z: number) => change({ zoom: clamp(z, 1, 6), ...(z <= 1 ? { pan: [0, 0] } : {}) })
export function StillZoom() {
  const t = useText(),
    zoom = useStudy((s) => s.zoom)
  return (
    <div className="transport still-zoom">
      <span>{t('Ảnh tĩnh', 'Static radiograph')}</span>
      <Button
        label={t('Thu nhỏ phim', 'Zoom out')}
        icon={Minus}
        disabled={zoom <= 1}
        onClick={() => zoomTo(zoom / 1.25)}
      />
      <input
        aria-label={t('Phóng ảnh', 'Magnification')}
        id="still-zoom"
        type="range"
        min={1}
        max={6}
        step={0.05}
        value={zoom}
        onChange={(e) => zoomTo(+e.target.value)}
      />
      <Button
        label={t('Phóng to phim', 'Zoom in')}
        icon={Plus}
        disabled={zoom >= 6}
        onClick={() => zoomTo(zoom * 1.25)}
      />
      <output className="num" htmlFor="still-zoom">
        {Math.round(zoom * 100)}%
      </output>
      <Button label={t('Vừa khung', 'Fit image')} icon={Scan} onClick={() => zoomTo(1)} />
    </div>
  )
}
function Radiograph({ c, reference }: { c: Disease; reference: boolean }) {
  const t = useText(),
    blind = useStudy(isBlind)
  const show = useStudy((s) => !s.hidden.includes(c.lesion)) && !reference && !blind
  const pin = useStudy((s) => (s.readMode ? s.readPin : undefined))
  const zoom = useStudy((s) => s.zoom),
    pan = useStudy((s) => s.pan)
  const [[w, h], container] = useSize()
  const [dims, dimensions] = useState<XY>([0, 0]),
    [error, fail] = useState(false)
  const src = reference ? credit(c.control)!.image! : c.image!
  const frame = useRef<HTMLDivElement>(null)
  const scale = Math.min((w - 12) / Math.max(1, dims[0]), (h - 12) / Math.max(1, dims[1])) * zoom
  const width = dims[0] * scale,
    height = dims[1] * scale
  const [cx, cy, rx, ry, angle] = c.zone!
  const canMark = blind && !reference
  const fingers = useRef(new Map<number, XY>())
  const start = useRef<{ point: XY; pan: XY; drag: boolean; gap: number; zoom: number } | null>(null)
  const distance = () => {
    const [a, b] = [...fingers.current.values()]
    return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0
  }
  useEffect(() => {
    const el = container.current!
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      zoomTo(get().zoom * Math.exp(-e.deltaY / 420))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [container])
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current
    if (!s || !fingers.current.has(e.pointerId)) return
    fingers.current.set(e.pointerId, [e.clientX, e.clientY])
    if (fingers.current.size === 2 && s.gap > 0) {
      s.drag = true
      zoomTo((s.zoom * distance()) / s.gap)
    } else if (fingers.current.size === 1 && !s.gap) {
      const dx = e.clientX - s.point[0],
        dy = e.clientY - s.point[1]
      if (Math.abs(dx) + Math.abs(dy) > 5) s.drag = true
      if (s.drag && zoom > 1)
        change({
          pan: [
            clamp(s.pan[0] + dx, -width * 0.45, width * 0.45),
            clamp(s.pan[1] + dy, -height * 0.45, height * 0.45),
          ],
        })
    }
  }
  const title = reference ? t('Bình thường · X-quang', 'Control · X-ray') : t('X-quang', 'Radiograph')
  const stop = (id: number) => {
    fingers.current.delete(id)
    if (!fingers.current.size) start.current = null
  }
  const locate = (x: number, y: number) => change({ readPin: [clamp(x, 0, 1), clamp(y, 0, 1), 0] })
  return (
    <section className="pane still-film" data-pane={reference ? 'reference' : 'slice'}>
      <PaneTitle name={reference ? 'reference' : 'slice'} title={<span>{title}</span>} icon={ImageIcon} />
      <div
        className={'image-area still-area' + (canMark ? ' aiming' : '')}
        ref={container}
        role={canMark ? 'application' : undefined}
        tabIndex={canMark ? 0 : undefined}
        aria-label={
          canMark
            ? t('Đánh dấu bằng phím mũi tên hoặc chạm vào phim', 'Mark with arrow keys or tap on the image')
            : undefined
        }
        onKeyDown={(e) => {
          if (!canMark) return
          const delta: Record<string, XY> = {
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
          }
          const pair = delta[e.key]
          if (!pair) return
          e.preventDefault()
          e.stopPropagation()
          const step = e.shiftKey ? 0.05 : 0.01
          locate((pin?.[0] ?? 0.5) + step * pair[0], (pin?.[1] ?? 0.5) + step * pair[1])
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          fingers.current.set(e.pointerId, [e.clientX, e.clientY])
          start.current = {
            point: [e.clientX, e.clientY],
            pan,
            drag: fingers.current.size > 1,
            gap: distance(),
            zoom,
          }
        }}
        onPointerMove={move}
        onPointerCancel={(e) => stop(e.pointerId)}
        onLostPointerCapture={(e) => stop(e.pointerId)}
        onPointerUp={(e) => {
          if (canMark && start.current && !start.current.drag && frame.current) {
            const r = frame.current.getBoundingClientRect()
            if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
              locate((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height)
          }
          stop(e.pointerId)
        }}
      >
        <div
          className="still-frame"
          ref={frame}
          style={{ width, height, left: (w - width) / 2 + pan[0], top: (h - height) / 2 + pan[1] }}
        >
          <img
            alt={title}
            draggable={false}
            src={asset(src)}
            onLoad={(e) => dimensions([e.currentTarget.naturalWidth, e.currentTarget.naturalHeight])}
            onError={() => fail(true)}
          />
          {show && (
            <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden className="film-hint">
              <ellipse
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                vectorEffect="non-scaling-stroke"
                transform={'rotate(' + angle + ' ' + cx + ' ' + cy + ')'}
                fill="#2bb5a018"
                stroke="#54e9cf"
                strokeWidth="2"
                strokeDasharray="7 4"
              />
            </svg>
          )}
          {pin && !reference && (
            <span
              className="read-pin"
              style={{ left: pin[0] * 100 + '%', top: pin[1] * 100 + '%' }}
              aria-hidden
            />
          )}
        </div>
        {error ? (
          <p className="failure" role="alert">
            {t('Không tải được ảnh.', 'Image unavailable.')}{' '}
            <button onClick={() => void openDisease(c.id, blind)}>{t('Tải lại', 'Reload')}</button>
          </p>
        ) : (
          !dims[0] && <div className="skeleton" />
        )}
      </div>
    </section>
  )
}
export default function CompareSplit({ name, v, axis }: { name: string; v: Volume; axis: Axis }) {
  const c = useStudy((s) => disease(s.caseId))
  if (c.image) return <Radiograph c={c} reference={name === 'reference'} />
  return <SliceViewer name="reference" axis={axis} v={v} />
}
export function ComparisonNote() {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    caseId = useStudy((s) => s.caseId)
  const split = useStudy((s) => s.pathSplit),
    state = useStudy((s) => s.controlStatus),
    blind = useStudy(isBlind)
  const progress = useStudy((s) => s.caseProgress),
    pin = useStudy((s) => s.readPin),
    right = useStudy((s) => s.right)
  const c = disease(caseId),
    reading = useStudy((s) => s.readMode)
  if (progress < 0)
    return (
      <div className="compare-note" role="alert">
        {t('Đang xem bản giảm độ phân giải.', 'Reduced resolution only.')}
        <Button
          icon={RefreshCcw}
          label={t('Thử tải đầy đủ', 'Retry full study')}
          onClick={() => void openDisease(c.id, reading)}
        >
          {t('Tải lại', 'Retry')}
        </Button>
      </div>
    )
  if (state === 'error')
    return (
      <div className="compare-note" role="alert">
        {t('Không tải được phim tham chiếu.', 'Control unavailable.')}
        <Button label={t('Tải lại', 'Retry')} icon={RefreshCcw} onClick={() => void toggleComparison()}>
          {t('Thử lại', 'Retry')}
        </Button>
      </div>
    )
  if (state === 'loading')
    return (
      <div className="compare-note" role="status">
        {t('Đang tải phim bình thường…', 'Loading control…')}
      </div>
    )
  const info = c.image
    ? t('Vị trí minh họa, không phải đo đạc.', 'Illustrative location, not a measurement.')
    : c.modality === 'MRI'
      ? t(
          'Mẫu não T1 trung bình, khác chuỗi xung. Đồng bộ theo mốc gần đúng.',
          'Mean T1 brain template, different sequence. Approximate landmark sync.',
        )
      : t(
          'CT bình thường của người khác. Cuộn theo mốc gần đúng, không chồng ảnh.',
          'Different subject’s normal CT. Approximate landmark sync, not registration.',
        )
  return (
    <div className={'compare-note' + (!split && !c.image && !blind ? ' compact' : '')}>
      {split && <Link2 size={15} />}
      <span>
        {blind && !right && !split
          ? pin
            ? t('Đã đánh dấu. Chọn chẩn đoán để nộp.', 'Point marked. Choose a diagnosis to submit.')
            : t('Chạm vào vùng bất thường trên phim.', 'Tap the abnormal area.')
          : split && c.image
            ? t(
                'Hai phim khác người, cùng vùng. Không đo đạc.',
                'Different people, same region. No measurements.',
              )
            : split || c.image
              ? info
              : pathWarning[lang]}
      </span>
      {blind && !right && (
        <Button
          className="primary"
          label={t('Chọn chẩn đoán', 'Choose diagnosis')}
          onClick={() => change({ right: true })}
        >
          {t('Chọn chẩn đoán', 'Choose diagnosis')}
        </Button>
      )}
    </div>
  )
}
