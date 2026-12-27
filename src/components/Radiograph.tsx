import { useEffect, useLayoutEffect, useRef, useState, useMemo } from 'react'
import type { PointerEvent } from 'react'
import {
  Scan,
  Crosshair,
  ImageDown,
  ScanLine,
  Blend,
  CircleHelp,
  X,
  Contrast,
  ZoomIn,
  ZoomOut,
  ChevronRight,
  Ruler,
} from 'lucide-react'
import type { Volume } from '../lib/volume'
import { labelAt } from '../lib/volume'
import { filmView, inDetector, readRay, type DetectorPoint } from '../lib/filmStudy'
import { useFilm, filmQuiz, filmScope, loadFilmNotes } from '../stores/film'
import { FilmNoteEditor, FilmNoteTools, paintFilmNotes } from './FilmNotes'
import type { Radiograph as Plate } from '../lib/projection'
import { includesLabel, projectPoint, renderFilm } from '../lib/projection'
import { clamp, direction, voxelToWorld } from '../lib/space'
import { arrangeLeaders, paintLeaders, noLeaders, leaderAt, type Callout } from '../lib/section'
import { useMaskStyle } from '../stores/section'
import { get, change, useStudy, useText, shownames } from '../stores/study'
import imaging from '../data/imaging.json'
import { Button, PaneTitle, Pop, Split } from './ui'
import { Notes } from './SourcesPanel'
import { useSize } from './SliceViewer'
import { byId, downloadBlob } from '../lib/references'
import { updated, getGroups } from '../lib/catalog'

const note = imaging.find((i) => i.id === 'drr')!
type Pick = { x: number; y: number; ids: number[] }
export function ProjectionTools() {
  const t = useText(),
    contrast = useStudy((s) => s.projectionContrast),
    invert = useStudy((s) => s.invert)
  const zoom = useStudy((s) => s.zoom)
  const pa = useStudy((s) => !s.isLocal && s.mode === 'explore' && s.dataset.radiograph)
  return (
    <>
      <Split />
      <Button
        icon={ZoomOut}
        label={t('Thu nhỏ', 'Zoom out')}
        onClick={() => change({ zoom: clamp(zoom / 1.25, 0.5, 5) })}
      />
      <Button
        icon={ZoomIn}
        label={t('Phóng to', 'Zoom in')}
        onClick={() => change({ zoom: clamp(zoom * 1.25, 0.5, 5) })}
      />
      <Button
        icon={Scan}
        label={t('Vừa khung', 'Fit image')}
        onClick={() => change({ zoom: 1, pan: [0, 0] })}
      />
      <Button
        icon={Contrast}
        label={t('Đảo sắc độ', 'Invert')}
        active={invert}
        onClick={() => change({ invert: !invert })}
      />
      <label className="film-contrast">
        {t('Tương phản', 'Contrast')}
        <input
          type="range"
          min=".5"
          max="2.5"
          step=".05"
          value={contrast}
          onChange={(e) => change({ projectionContrast: +e.target.value })}
        />
        <span className="num">{contrast.toFixed(2)}</span>
      </label>
      {pa && (
        <Button
          id="pa-film"
          label={t('Đo tỷ số tim trên phim PA thật', 'Measure CTR on a real PA film')}
          icon={Ruler}
          onClick={() => change({ modal: 'pa' })}
        >
          PA · CTR
        </Button>
      )}
    </>
  )
}
export function ProjectionBar() {
  const angle = useStudy((s) => s.projectionAngle),
    t = useText()
  const quiz = useStudy(filmQuiz)
  if (quiz)
    return (
      <div className="transport film-bar">
        <span>
          {t('Mốc chiếu mô phỏng', 'Simulated landmarks')} · DRR {angle}°
        </span>
        <span>{t('Tư thế cố định khi làm bài', 'View locked during practice')}</span>
      </div>
    )
  return (
    <div className="transport film-bar">
      <div className="segmented">
        {[
          [0, t('Thẳng', 'Frontal')],
          [45, t('Chếch', 'Oblique')],
          [90, t('Nghiêng', 'Lateral')],
        ].map(([n, title]) => (
          <Button
            id={'angle-' + n}
            key={n}
            label={String(title)}
            active={angle === n}
            onClick={() => change({ projectionAngle: Number(n) })}
          >
            {title}
          </Button>
        ))}
      </div>
      <Split />
      <input
        id="angle"
        type="range"
        aria-label={t('Góc chiếu', 'Projection angle')}
        value={angle}
        min="-90"
        max="90"
        step="1"
        onChange={(e) => change({ projectionAngle: +e.target.value })}
      />
      <output htmlFor="angle">{angle}°</output>
    </div>
  )
}

export default function Radiograph({ v }: { v: Volume }) {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    angle = useStudy((s) => s.projectionAngle)
  const [size, host] = useSize(),
    [w, h] = size
  const canvas = useRef<HTMLCanvasElement>(null)
  const [result, setResult] = useState<Plate>()
  const [failed, fail] = useState(false)
  const request = useRef<(n: number) => void>(() => {})
  const [pick, mark] = useState<Pick>()
  const [tip, hover] = useState<Pick>()
  const [page, pageTo] = useState(0)
  const leaders = useStudy((s) => s.leaders)
  const dataset = useStudy((s) => s.dataset)
  const view = useMemo(() => filmView(dataset, angle), [dataset, angle])
  const quiz = useStudy(filmQuiz)
  const scope = useStudy(filmScope)
  const { marks, pin, drawing, draft, scope: loaded } = useFilm()
  const editing = scope && !quiz && loaded === scope && drawing
  const canAnswer = useStudy((s) => filmQuiz(s) && !s.answered)
  useLayoutEffect(() => {
    if (!scope) return
    loadFilmNotes(scope)
    return () => loadFilmNotes()
  }, [scope])
  const style = useMaskStyle()
  const items = useStudy((s) => s.items),
    names = useStudy(shownames)
  const point = useStudy((s) => s.point),
    show = useStudy((s) => s.showCross)
  const selected = useStudy((s) => s.hovered || s.selected)
  const hidden = useStudy((s) => s.hidden),
    alpha = useStudy((s) => s.alpha)
  const outline = useStudy((s) => s.projectionOutline)
  const active =
    view && !view.labels.includes(selected)
      ? 0
      : quiz
        ? names
          ? selected
          : 0
        : outline &&
            names &&
            style &&
            style.mode !== 'off' &&
            style.lut[selected * 4 + 3] &&
            !hidden.includes(selected) &&
            alpha[items.find((i) => i.id === selected)?.group ?? ''] !== 0
          ? selected
          : 0
  const contrast = useStudy((s) => s.projectionContrast),
    invert = useStudy((s) => s.invert)
  const zoom = useStudy((s) => s.zoom),
    pan = useStudy((s) => s.pan)
  const local = useStudy((s) => s.isLocal)
  const start = useRef<{ x: number; y: number; pan: [number, number]; moved: boolean } | null>(null)
  useEffect(() => {
    // One active operation and one replaceable request. Do not build a queue
    // of stale views during rapid dragging or transfer away the MPR buffers.
    const worker = new Worker(new URL('../lib/projection.worker.ts', import.meta.url), { type: 'module' })
    let busy = false,
      pending: number | undefined
    request.current = (n) => {
      if (busy) {
        pending = n
        return
      }
      busy = true
      worker.postMessage(n)
    }
    worker.onmessage = ({ data }: { data: Plate | null }) => {
      busy = false
      if (data) setResult(data)
      else fail(true)
      if (pending !== undefined && pending !== data?.g.angle) request.current(pending)
      pending = undefined
    }
    worker.onerror = () => fail(true)
    worker.postMessage({ image: v.image, labels: v.labels, highest: Math.max(0, ...items.map((i) => i.id)) })
    return () => worker.terminate()
  }, [v, items])
  useEffect(() => {
    mark(undefined)
    hover(undefined)
    if (view) change({ hovered: 0 })
    request.current(angle)
  }, [angle, v, items, view])
  useEffect(() => {
    if (quiz || editing) {
      mark(undefined)
      hover(undefined)
    }
  }, [quiz, editing])
  useEffect(() => {
    const el = host.current!
    function wheel(e: WheelEvent) {
      e.preventDefault()
      if (e.ctrlKey || e.metaKey) change({ zoom: clamp(get().zoom * Math.exp(-e.deltaY / 420), 0.5, 5) })
      else if (!filmQuiz(get()) && !useFilm.getState().drawing)
        change({ projectionAngle: clamp(get().projectionAngle + Math.sign(e.deltaY) * 3, -90, 90) })
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [host])
  const pixels = useMemo(() => {
    if (!result) return
    const { width, height } = result.g
    const surface = document.createElement('canvas')
    surface.width = width
    surface.height = height
    surface
      .getContext('2d')!
      .putImageData(
        new ImageData(
          renderFilm(
            result,
            angle === result.g.angle ? active : 0,
            contrast,
            invert,
            style?.opacity,
            style?.mode === 'fill',
          ),
          width,
          height,
        ),
        0,
        0,
      )
    return surface
  }, [result, active, contrast, invert, style, angle])
  const box = useMemo(() => {
    if (!result) return
    const { width, height, du, dz } = result.g
    const scale = zoom * Math.min((w - 32) / (width * du), (h - 42) / (height * dz))
    const dw = width * du * scale,
      dh = height * dz * scale
    return { dw, dh, x: (w - dw) / 2 + pan[0], y: (h - dh) / 2 + pan[1] }
  }, [result, w, h, zoom, pan])
  const tags = useMemo(() => {
    if (!leaders || !style || !result || !box || local || !v.meta || angle !== result.g.angle)
      return noLeaders
    const list: Callout[] = []
    const g = result.g
    for (const s of items) {
      if (view && !view.labels.includes(s.id)) continue
      if (!style.lut[4 * s.id + 3]) continue
      const object = v.meta.objects.find((o) => o.id === s.id)
      if (!object) continue
      const p = voxelToWorld(object.point, v)
      const [u, t] = projectPoint(g, p)
      // A marker is allowed only on a detector pixel whose actual beam crosses this ID.
      if (!includesLabel(result, Math.round(t) * g.width + Math.round(u), s.id)) continue
      const x = box.x + ((u + 0.5) * box.dw) / g.width,
        y = box.y + ((t + 0.5) * box.dh) / g.height
      if (x < 3 || y < 3 || x >= w - 3 || y >= h - 3) continue
      list.push({ id: s.id, point: p, color: s.color, name: s[lang], target: [x, y] })
    }
    return arrangeLeaders({ w, h }, list, page)
  }, [leaders, style, result, box, local, v, angle, items, lang, w, h, page, view])
  useLayoutEffect(() => {
    if (!result || !box || !pixels || !w || !h) return
    const { g } = result,
      { x, y, dw, dh } = box,
      el = canvas.current!,
      ctx = el.getContext('2d')!
    const ratio = Math.min(2, Math.max(devicePixelRatio, 1.5))
    el.width = w * ratio
    el.height = h * ratio
    ctx.scale(ratio, ratio)
    ctx.fillStyle = '#050607'
    ctx.fillRect(0, 0, w, h)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(pixels, x, y, dw, dh)
    if (
      show &&
      !quiz &&
      v.labels.length &&
      (!view || (names && g.angle === angle && view.labels.includes(labelAt(v, point))))
    ) {
      const [a, b] = projectPoint(g, point),
        u = x + ((a + 0.5) / g.width) * dw,
        r = y + ((b + 0.5) / g.height) * dh
      ctx.strokeStyle = '#56d6c0'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(u, r, 4, 0, Math.PI * 2)
      for (const q of [-1, 1]) {
        ctx.moveTo(u + q * 7, r)
        ctx.lineTo(u + q * 17, r)
        ctx.moveTo(u, r + q * 7)
        ctx.lineTo(u, r + q * 17)
      }
      ctx.stroke()
    }
    const write = (s: string, px: number, py: number, align: CanvasTextAlign = 'center') => {
      ctx.textAlign = align
      ctx.strokeStyle = '#090b0d'
      ctx.lineWidth = 3
      ctx.strokeText(s, px, py)
      ctx.fillStyle = '#dce9e9'
      ctx.fillText(s, px, py)
    }
    ctx.font = '12px "IBM Plex Mono",monospace'
    write('DRR  ' + g.angle + '°', 12, 21, 'left')
    write('×' + zoom.toFixed(2), w - 12, 21, 'right')
    write('S', w / 2, 21)
    write('I', w / 2, h - 12)
    write(direction([g.c, g.s, 0]), 14, h / 2)
    write(direction([-g.c, -g.s, 0]), w - 14, h / 2)
    if (names && active && !tags.entries.length && angle === g.angle)
      write(items.find((i) => i.id === active)?.[lang] ?? '', 12, h - 12, 'left')
    paintLeaders(ctx, tags, selected, active)
    if (scope && loaded === scope && angle === g.angle) {
      paintFilmNotes(
        ctx,
        box,
        w,
        h,
        quiz ? [] : draft ? [...marks, draft] : marks,
        quiz ? pin?.at : undefined,
      )
    }
    el.dataset.angle = String(g.angle)
    el.dataset.highlight = String(active)
  }, [
    result,
    box,
    pixels,
    w,
    h,
    show,
    point,
    v,
    zoom,
    names,
    active,
    items,
    lang,
    tags,
    selected,
    scope,
    loaded,
    angle,
    view,
    quiz,
    marks,
    draft,
    pin,
  ])
  const ray = (e: PointerEvent<HTMLDivElement>): Pick | undefined => {
    if (!result || !box || !style || local || quiz || editing || angle !== result.g.angle) return
    const rect = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - rect.x,
      y = e.clientY - rect.y
    const leader = leaderAt([x, y], tags)
    if (leader) return { x, y, ids: [leader.id] }
    const i = Math.floor(((x - box.x) / box.dw) * result.g.width)
    const j = Math.floor(((y - box.y) / box.dh) * result.g.height)
    if (i < 0 || j < 0 || i >= result.g.width || j >= result.g.height) return
    const ids = items
      .filter(
        (o) =>
          (!view || view.labels.includes(o.id)) &&
          style.lut[4 * o.id + 3] &&
          includesLabel(result, j * result.g.width + i, o.id),
      )
      .map((o) => o.id)
    return ids.length ? { x, y, ids } : undefined
  }
  const place = (at: DetectorPoint) => {
    if (!view || !result || !canAnswer) return
    const choice = readRay(result, view, at)
    if (choice) {
      useFilm.setState({ pin: choice })
      if (innerWidth <= 960) change({ right: true })
    }
  }
  const choose = (e: PointerEvent<HTMLDivElement>) => {
    const gesture = start.current
    start.current = null
    if (!gesture || !result || angle !== result.g.angle || !box || local) return
    const bounds = e.currentTarget.getBoundingClientRect()
    const relative = (x: number, y: number): DetectorPoint => [
      (x - bounds.left - box.x) / box.dw,
      (y - bounds.top - box.y) / box.dh,
    ]
    const at = relative(e.clientX, e.clientY)
    if (editing) {
      if (!inDetector(at) || draft) return
      const from = relative(gesture.x, gesture.y)
      useFilm.setState({
        draft: { at, from: gesture.moved && inDetector(from) ? from : undefined, text: '' },
      })
      return
    }
    if (gesture.moved) return
    if (quiz) return place(at)
    const hit = ray(e)
    if (!hit) return mark(undefined)
    const { x, y, ids } = hit
    if (ids.length === 1) {
      get().focus(ids[0])
      change({ projectionOutline: true })
      mark(undefined)
    } else mark({ x, y, ids })
  }
  const save = () => {
    const el = canvas.current!,
      out = document.createElement('canvas')
    out.width = el.width
    out.height = el.height + 74
    const c = out.getContext('2d')!
    c.fillStyle = '#11171b'
    c.fillRect(0, 0, out.width, out.height)
    c.drawImage(el, 0, 0)
    c.fillStyle = '#e4f2ee'
    c.font = '15px "Inter Variable", sans-serif'
    const source = local ? null : byId(get().dataset.referenceId[0])
    c.fillText(
      t(
        'AnatoSlice · X-quang mô phỏng từ CT · Chỉ để học',
        'AnatoSlice · CT projection, not an acquired film · Study only',
      ) +
        (view ? t(' · Mốc chiếu mô phỏng', ' · Simulated landmarks') : '') +
        ' · ' +
        updated,
      10,
      el.height + 22,
      el.width - 20,
    )
    if (source)
      c.fillText(
        source.author + ' · ' + source.url + ' · ' + source.license,
        10,
        el.height + 44,
        el.width - 20,
      )
    c.fillText(note.referenceId.map((id) => byId(id).url).join(' · '), 10, el.height + 64, el.width - 20)
    out.toBlob((b) => {
      if (b) downloadBlob(b, 'AnatoSlice-DRR-' + angle + '.png')
    })
  }
  return (
    <section className="pane film" data-pane="projection">
      <PaneTitle
        icon={ScanLine}
        title={<span>{t('X-quang mô phỏng', 'Simulated X-ray')}</span>}
        name="projection"
      >
        <Pop label={t('Cách đọc hình chiếu', 'Projection help')} icon={CircleHelp} side="end">
          <p className="menu-note">
            {note[lang]}
            <Notes ids={note.referenceId} />
          </p>
          {!local && (
            <p className="menu-note">
              {t(
                'Chọn điểm để xem các nhãn trên tia. Chọn tên để về mốc của nhãn trong 3D. Mặt phẳng CT không giới hạn chùm tia.',
                'Pick a ray to see intersecting labels. Choosing a name locates its 3D landmark. The slice plane does not truncate the beam.',
              )}
            </p>
          )}
        </Pop>
        {scope && !quiz && <FilmNoteTools />}
        <Button
          icon={ImageDown}
          label={t('Xuất hình chiếu (PNG)', 'Export projection (PNG)')}
          disabled={result?.g.angle !== angle || !!draft}
          onClick={save}
        />
        {!local && !quiz && (!view || !!view.labels.length) && (
          <>
            <Button
              icon={Blend}
              id="outline"
              label={t('Viền cấu trúc', 'Structure outline')}
              active={outline}
              onClick={() => change({ projectionOutline: !outline })}
            />
            <Button
              icon={Crosshair}
              label={t('Chiếu điểm từ CT', 'Project the CT point')}
              active={show}
              onClick={() => change({ showCross: !show })}
            />
          </>
        )}
      </PaneTitle>
      <div
        className="image-area"
        ref={host}
        onPointerDown={(e) => {
          if (!e.isPrimary) return
          hover(undefined)
          change({ hovered: 0 })
          e.currentTarget.setPointerCapture(e.pointerId)
          mark(undefined)
          start.current = { x: e.clientX, y: e.clientY, pan, moved: false }
        }}
        onPointerMove={(e) => {
          const a = start.current
          if (!a && e.isPrimary && !pick && !quiz && !editing) {
            const hit = ray(e)
            const id = hit?.ids.length === 1 ? hit.ids[0] : 0
            if (get().hovered !== id) change({ hovered: id })
            hover(hit)
          }
          if (!a || !e.isPrimary) return
          const dx = e.clientX - a.x,
            dy = e.clientY - a.y
          if (Math.hypot(dx, dy) > 4) a.moved = true
          if (a.moved && !editing) change({ pan: [a.pan[0] + dx, a.pan[1] + dy] })
        }}
        onPointerUp={choose}
        onPointerLeave={() => {
          hover(undefined)
          change({ hovered: 0 })
        }}
        onPointerCancel={() => {
          start.current = null
        }}
      >
        <canvas
          className="film-canvas"
          tabIndex={canAnswer ? 0 : undefined}
          onKeyDown={(e) => {
            if (
              !canAnswer ||
              !result ||
              !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.key)
            )
              return
            e.preventDefault()
            e.stopPropagation()
            const [u, v] = pin?.at ?? [0.5, 0.5]
            const { width, height } = result.g
            const delta = e.shiftKey ? 5 : 1
            const step = (x: number, n: number, offset: number) =>
              (clamp(Math.floor(x * n) + offset * delta, 0, n - 1) + 0.5) / n
            place([
              step(u, width, Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')),
              step(v, height, Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')),
            ])
          }}
          data-notes={scope && !quiz && loaded === scope ? marks.length : undefined}
          data-leaders={tags.entries.map((x) => x.id).join(',')}
          ref={canvas}
          aria-label={t('Chiếu toàn bộ CT', 'Whole CT projection') + ' ' + (result?.g.angle ?? angle) + '°'}
        />
        {scope && !quiz && <FilmNoteEditor key={scope + Boolean(draft)} />}
        {failed ? (
          <span role="alert" className="failure">
            {t('Không thể dựng hình chiếu. Quay lại CT.', 'Could not compute the projection. Return to CT.')}
          </span>
        ) : (
          result?.g.angle !== angle && (
            <span className="computing" role="status">
              {t('Đang chiếu', 'Projecting')} {angle}°
            </span>
          )
        )}
        {names && !quiz && tip && !pick && result?.g.angle === angle && (
          <span
            role="tooltip"
            className="tip slice-tip"
            style={{
              left: clamp(tip.x + 13, 4, Math.max(4, w - 237)),
              top: clamp(tip.y + 14, 4, Math.max(4, h - 123)),
            }}
          >
            {tip.ids.length === 1 ? (
              items
                .filter((s) => s.id === tip.ids[0])
                .map((o) => (
                  <span key={o.id}>
                    <b>{o[lang]}</b>
                    <br />
                    {o.latin}
                    <br />
                    <small>{getGroups(dataset).find((g) => g.id === o.group)?.[lang]}</small>
                  </span>
                ))
            ) : (
              <>
                <b>
                  {tip.ids.length} {t('cấu trúc trên cùng tia', 'structures on this ray')}
                </b>
                <span>
                  {tip.ids
                    .slice(0, 3)
                    .map((id) => items.find((o) => o.id === id)?.[lang])
                    .join(', ')}
                  {tip.ids.length > 3 ? '…' : ''}
                </span>
                <small>{t('Bấm để chọn theo tên', 'Click to choose by name')}</small>
              </>
            )}
          </span>
        )}
        {tags.pages > 1 && (
          <button
            className="label-pages"
            title={t('Trang chú thích tiếp', 'Next label page')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => pageTo((tags.page + 1) % tags.pages)}
          >
            {tags.page + 1} / {tags.pages}
            <ChevronRight size={13} />
          </button>
        )}
        {pick && names && !quiz && result?.g.angle === angle && (
          <div
            className="ray-choice"
            style={{
              left: clamp(pick.x, 6, Math.max(6, w - 250)),
              top: clamp(pick.y, 6, Math.max(6, h - 195)),
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
          >
            <header>
              {t('Nhãn trên tia', 'Labels on ray')} · {pick.ids.length}
              <Button icon={X} label={t('Đóng', 'Close')} onClick={() => mark(undefined)} />
            </header>
            {pick.ids.map((id, i) => (
              <Button
                key={id}
                label={names ? items.find((o) => o.id === id)![lang] : String(i + 1)}
                onClick={() => {
                  get().focus(id)
                  change({ projectionOutline: true })
                  mark(undefined)
                }}
              >
                {names ? items.find((o) => o.id === id)![lang] : t('Cấu trúc ', 'Structure ') + (i + 1)}
              </Button>
            ))}
          </div>
        )}
      </div>
      <div className="film-notice">
        {view
          ? view.labels.length
            ? t(
                'Mốc chiếu mô phỏng · Có thể chồng hình. Không đo HU.',
                'Simulated landmarks · Overlap is possible. No point HU.',
              )
            : t('Chưa có nhãn cho góc này. Chọn 0° hoặc 90°.', 'No labels at this angle. Choose 0° or 90°.')
          : t('Chiếu toàn bộ CT, không đo HU tại điểm.', 'Whole-volume simulation, no point HU.')}
        <Notes ids={note.referenceId} />
      </div>
    </section>
  )
}
