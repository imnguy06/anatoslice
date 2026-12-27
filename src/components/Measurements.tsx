import { Fragment, useRef, useState, type PointerEvent, type KeyboardEvent } from 'react'
import { Ruler, RotateCcw, ScanLine, ArrowRight } from 'lucide-react'
import { asset, type Structure } from '../lib/catalog'
import { credit } from '../lib/pathology'
import {
  chestRatio,
  guidesFor,
  handlePositions,
  insideFilm,
  measurementAt,
  widthOf,
  type Guide,
  type Point2,
  type Widths,
} from '../lib/measurements'
import { useSize } from './SliceViewer'
import { change, get, useStudy, useText } from '../stores/study'
import { navigateTo } from '../stores/section'
import { Button, Modal } from './ui'
import { Notes, Sources } from './SourcesPanel'
import { CreditDetails } from './pathology/ImageCredit'

export const hasGuides = (ds: string) => guidesFor(ds).length > 0
function start(g: Guide) {
  const s = get()
  if (s.isLocal || s.mode !== 'explore' || s.dataset.id !== g.dataset) return
  if (!g.plane) {
    if (s.dataset.radiograph) change({ modal: 'pa' })
    return
  }
  const cut = s.dataset.planes?.find((p) => p.id === g.plane)
  if (!cut || !navigateTo(cut)) return
  change({
    tool: 'measure',
    layout: 'pair',
    order: [],
    showCross: false,
    leaders: false,
    layer: 'off',
    infoTab: 'measure',
    zoom: 1.75,
    lock: false,
  })
}
export function MeasurementLink({ item }: { item: Structure }) {
  const t = useText(),
    active = useStudy((s) => s.layout !== 'projection' && s.mode === 'explore')
  const g = guidesFor(item.dataset).find((g) => g.labels?.includes(item.id))
  if (!g || !active) return null
  const label = t('Đến lát thực hành đo', 'Go to measurement slice')
  return (
    <Button icon={Ruler} className="measure-link" label={label} onClick={() => start(g)}>
      {label}
    </Button>
  )
}
export function MeasureShortcuts() {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    d = useStudy((s) => s.dataset)
  const guides = guidesFor(d.id)
  if (!guides.length) return null
  return (
    <>
      <h3>{t('Thực hành đo', 'Measurement practice')}</h3>
      {guides.map((g) => (
        <div key={g.id} className="cut-row">
          <button data-measure={g.id} onClick={() => start(g)}>
            {g.title[lang]} <small>{g.plane ? d.modality : 'PA'}</small>
          </button>
          <Notes ids={g.referenceId} />
        </div>
      ))}
    </>
  )
}
export function MeasureGuide() {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    d = useStudy((s) => s.dataset)
  const v = useStudy((s) => s.volume),
    point = useStudy((s) => s.point)
  const axis = useStudy((s) => s.axis),
    tilt = useStudy((s) => s.tilt),
    marks = useStudy((s) => s.marks)
  const active = useStudy((s) => s.tool === 'measure')
  return (
    <div className="article measure-guide">
      {guidesFor(d.id).map((g) => {
        const cut = d.planes?.find((p) => p.id === g.plane)
        const here = cut && v && measurementAt(v, v.key, point, axis, tilt, cut, marks)
        const action = cut
          ? t('Đặt thước tại mốc', 'Measure at landmark')
          : t('Mở phim PA thật', 'Open PA film')
        return (
          <section key={g.id} data-measure-guide={g.id}>
            <div className="group-name">{cut ? d.modality : t('X-quang PA', 'PA radiograph')}</div>
            <h2>{g.title[lang]}</h2>
            {cut && (
              <p>
                {t(
                  'Kéo từ bờ này sang bờ kia trên lát gợi ý. Lớp màu sẽ tắt để không che bờ mạch.',
                  'Drag across the vessel on the suggested section. The overlay turns off to leave the edges visible.',
                )}
              </p>
            )}
            <Button
              id={'practice-' + g.id}
              icon={cut ? Ruler : ScanLine}
              label={action}
              className="focus-button"
              active={!!here?.atTarget && active}
              onClick={() => start(g)}
            >
              {action}
            </Button>
            {here?.atTarget && (
              <div className="read-length row-between">
                {t('Đoạn vừa đo', 'Latest line')}{' '}
                <output id="line-mm">
                  {here.mm === undefined ? t('Chưa đo', 'No line') : here.mm.toFixed(1) + ' mm'}
                </output>
              </div>
            )}
            <p>
              {g[lang]}
              <Notes ids={g.referenceId} />
            </p>
            <Sources ids={g.referenceId} />
          </section>
        )
      })}
    </div>
  )
}

type Kind = 'A' | 'B'
type End = 'a' | 'b'
const arrows: Record<string, Point2> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}
function moved(p: Point2, e: KeyboardEvent, size: Point2): Point2 {
  const [x, y] = arrows[e.key],
    k = e.shiftKey ? 10 : 1
  return insideFilm([p[0] + k * x, p[1] + k * y], size)
}
const options: Kind[] = ['A', 'B']
export function ChestFilm() {
  const d = useStudy((s) => s.dataset),
    t = useText(),
    lang = useStudy((s) => s.lang)
  const entry = d.radiograph ? credit(d.radiograph) : undefined
  const guide = guidesFor(d.id).find((g) => !g.plane)
  const [size, resize] = useState<Point2>([0, 0])
  const [error, fail] = useState(false)
  const [active, select] = useState<Kind>('A')
  const [cursor, setCursor] = useState<Point2>()
  const [lines, draw] = useState<Widths>({})
  const [viewport, filmRef] = useSize()
  const handles = handlePositions(lines, size, viewport)
  const drag = useRef<
    { kind: Kind; end: End; point: Point2; create: boolean; original?: Point2 } | undefined
  >(undefined)
  const [w, h] = size
  if (!entry?.image || !guide) return null
  const optionsText = { A: t('Bóng tim', 'Heart'), B: t('Lồng ngực', 'Thorax') }
  const ratio = chestRatio(lines)
  const xy = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return insideFilm(
      [((e.clientX - rect.left) / rect.width) * w, ((e.clientY - rect.top) / rect.height) * h],
      size,
    )
  }
  const place = (kind: Kind, key: End, p: Point2, replace = false) => {
    draw((before) => ({
      ...before,
      [kind]: replace || !before[kind] ? { a: p } : { ...before[kind], [key]: p },
    }))
  }
  const advance = (k: Kind) => {
    if (k === 'A' && !widthOf(lines.B)) select('B')
    else if (k === 'B' && !widthOf(lines.A)) select('A')
  }
  const begin = (e: PointerEvent<HTMLDivElement>) => {
    if (!w || !e.isPrimary || e.button !== 0) return
    const hit = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-end]')
    const kind = (hit?.dataset.line as Kind) ?? active
    const p = xy(e),
      create = !hit && (!lines[kind] || !!lines[kind]?.b)
    const end = (hit?.dataset.end as End) ?? 'b'
    select(kind)
    setCursor(undefined)
    drag.current = { kind, end, point: p, create, original: hit ? lines[kind]?.[end] : undefined }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (!hit) place(kind, end, p, create)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = drag.current
    if (!w || !r || !e.isPrimary) return
    const p = xy(e)
    if (r.original)
      place(
        r.kind,
        r.end,
        insideFilm([r.original[0] + p[0] - r.point[0], r.original[1] + p[1] - r.point[1]], size),
      )
    else if (!r.create || Math.abs(p[0] - r.point[0]) >= 2) place(r.kind, r.end, p)
  }
  const stop = (e: PointerEvent<HTMLDivElement>) => {
    const r = drag.current
    if (!r || !e.isPrimary) return
    if (r.create) move(e)
    if (widthOf(lines[r.kind]) > 0 || (r.create && Math.abs(xy(e)[0] - r.point[0]) >= 2)) advance(r.kind)
    drag.current = undefined
  }
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!w || e.currentTarget !== e.target) return
    const p = cursor ?? insideFilm([w / 2, h / 2], size)
    if (arrows[e.key]) setCursor(moved(p, e, size))
    else if (e.key === 'Enter' || e.key === ' ') {
      const fresh = !lines[active] || !!lines[active]?.b
      place(active, 'b', p, fresh)
      if (!fresh && p[0] !== lines[active]?.a[0]) advance(active)
    } else return
    e.preventDefault()
  }
  const pos = ([x, y]: Point2) => ({ left: (x / w) * 100 + '%', top: (y / h) * 100 + '%' })
  const explain = t(
    'Kéo ngang A rồi B. Hoặc bấm hai đầu từng đoạn. Kéo chấm tròn để chỉnh.',
    'Drag across A then B, or click two endpoints each. Drag a handle to adjust.',
  )
  const keyboard = t(
    'Dùng mũi tên để di chuyển, Shift để đi nhanh và Enter để đặt từng đầu.',
    'Move with arrows, Shift for larger steps and Enter to place each endpoint.',
  )
  return (
    <Modal title={guide.title[lang] + ' · PA'}>
      <div className="ctr-study">
        <figure>
          <div
            className="pa-image"
            role="application"
            aria-label={explain + ' ' + keyboard}
            tabIndex={0}
            ref={filmRef}
            onPointerDown={begin}
            onPointerMove={move}
            onPointerUp={stop}
            onPointerCancel={() => {
              drag.current = undefined
            }}
            onKeyDown={keys}
            onBlur={() => setCursor(undefined)}
          >
            <img
              src={asset(entry.image)}
              draggable={false}
              alt={t('Phim ngực sau trước, độc lập với CT', 'PA chest radiograph independent of the CT')}
              onLoad={(e) => resize([e.currentTarget.naturalWidth, e.currentTarget.naturalHeight])}
              onError={() => fail(true)}
            />
            {error && (
              <p role="alert">
                {t(
                  'Không tải được phim. Đóng và thử lại khi có mạng.',
                  'Film unavailable. Close and retry when online.',
                )}
              </p>
            )}
            {!!w &&
              options.map((k) => {
                const line = lines[k]
                if (!line) return null
                const { a, b } = line
                const mid = b ? (a[1] + b[1]) / 2 : a[1]
                return (
                  <div key={k} className={'pa-line pa-' + k}>
                    {b && (
                      <>
                        <svg viewBox={'0 0 ' + w + ' ' + h} aria-hidden>
                          <path
                            d={'M' + a[0] + ' ' + a[1] + 'V' + mid + 'H' + b[0] + 'V' + b[1]}
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                        <span aria-hidden style={pos([(a[0] + b[0]) / 2, mid])}>
                          {k}
                        </span>
                      </>
                    )}
                    {(['a', 'b'] as End[]).map((end, i) => {
                      const pt = line[end]
                      if (!pt) return null
                      const handle = handles.get(k + end)
                      return (
                        <Fragment key={end}>
                          {handle && (
                            <svg className="pa-offset" viewBox={'0 0 ' + w + ' ' + h} aria-hidden>
                              <line
                                x1={pt[0]}
                                y1={pt[1]}
                                x2={handle[0]}
                                y2={handle[1]}
                                vectorEffect="non-scaling-stroke"
                              />
                              <circle cx={pt[0]} cy={pt[1]} r={(2 * w) / viewport[0]} />
                            </svg>
                          )}
                          <button
                            className="pa-point"
                            data-end={end}
                            data-line={k}
                            aria-label={
                              k + ' ' + optionsText[k] + ' ' + (i + 1) + ': ' + pt.join(', ') + ' px'
                            }
                            style={pos(handle ?? pt)}
                            onKeyDown={(e) => {
                              if (!arrows[e.key]) return
                              e.preventDefault()
                              place(k, end, moved(pt, e, size))
                            }}
                            onFocus={() => select(k)}
                          />
                        </Fragment>
                      )
                    })}
                  </div>
                )
              })}
            {cursor && (
              <span className="pa-cursor" style={pos(cursor)} aria-hidden>
                +
              </span>
            )}
          </div>
          <figcaption className="pa-credit">
            <CreditDetails entry={entry} />
          </figcaption>
        </figure>
        <div className="ctr-tools">
          <p className="pa-hint">
            {t(
              'Phim PA riêng, không ghép với CT. Tự đặt hai bề ngang, không có nhãn phân đoạn.',
              'Separate PA study. No CT registration or segmentation. Place both widths manually.',
            )}
          </p>
          <p>{explain}</p>
          <div className="pa-actions">
            {options.map((k) => (
              <Button
                id={'width-' + k}
                key={k}
                label={optionsText[k]}
                active={active === k}
                onClick={() => select(k)}
              >
                <span>
                  {k} · {optionsText[k]}
                </span>
                <span className="num">
                  {widthOf(lines[k]) ? widthOf(lines[k]) + ' px' : t('Chưa đo', 'Not set')}
                </span>
              </Button>
            ))}
          </div>
          <div className="pa-result row-between">
            <span>CTR · A / B</span>
            <output id="ctr" data-value={ratio?.toFixed(4)}>
              {ratio === undefined
                ? '…'
                : ratio.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3,
                  })}
            </output>
          </div>
          <Button
            id="clear-widths"
            label={t('Đo lại', 'Reset widths')}
            icon={RotateCcw}
            onClick={() => {
              draw({})
              select('A')
              setCursor(undefined)
            }}
          >
            {t('Đo lại', 'Reset widths')}
          </Button>
          <p>
            {guide[lang]}
            <Notes ids={guide.referenceId} />
          </p>
          <p className="minor">{keyboard}</p>
          <Sources ids={guide.referenceId} />
          <Button
            label={t('Trở lại trình xem', 'Back to viewer')}
            icon={ArrowRight}
            onClick={() => change({ modal: 'none' })}
          >
            {t('Trở lại trình xem', 'Back to viewer')}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
