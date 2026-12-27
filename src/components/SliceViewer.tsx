import { useEffect, useLayoutEffect, useState, useRef, useMemo } from 'react'
import type { PointerEvent } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { ScanLine, Crosshair, ImageDown, ChevronRight } from 'lucide-react'
import { axNames, getGroups } from '../lib/catalog'
import { useMaskStyle } from '../stores/section'
import { leaderAt, leaderPage, noLeaders, paintLeaders, visibleMask } from '../lib/section'
import { step, change, get, shownames, useStudy, useText, isBlind, isLocating } from '../stores/study'
import type { Tool } from '../stores/study'
import { identityTilt, linearIndex, clamp, relative, dot, sub, limit, add, scale } from '../lib/space'
import { disease, mapControl } from '../lib/pathology'
import type { Axis } from '../lib/space'
import { labelAt, scalar, units } from '../lib/volume'
import { observeSlices, sourceAt } from '../lib/slices'
import type { Volume } from '../lib/volume'
import { frame, toWorld, toScreen } from '../lib/reslice'
import { useCore } from '../lib/cornerstone/load'
import { fastSlice } from '../lib/fast'
import type { XY } from '../lib/reslice'
import { drawOverlay } from '../lib/overlay'
import { markKey, paintMarks } from '../lib/marks'
import type { Mark } from '../lib/marks'
import type { Frame } from '../lib/reslice'
import { Button, PaneTitle } from './ui'
import CompareView from './CompareView'
import { updateMarks } from '../stores/annotations'
import { exportSlice } from '../lib/exportSlice'

export type SliceProps = { v: Volume; axis: Axis; name: string }
const noMarks: Mark[] = []
export default function SliceViewer({ v, axis, name }: SliceProps) {
  const lang = useStudy((s) => s.lang),
    t = useText()
  const [w, h] = useSize()
  const overlay = useRef<HTMLCanvasElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<{ render: (f: Frame, dpr: number) => void; dispose: () => void } | null>(null)
  const [error, fail] = useState(false),
    [hint, setHint] = useState<{ id: number; pos: XY; ras: string } | null>(null)
  const inQuiz = useStudy((s) => s.mode === 'quiz')
  const spotting = useStudy(isLocating)
  const prompt = useStudy((s) =>
    isLocating(s) && !s.right ? (s.items.find((i) => i.id === s.quizTarget)?.[s.lang] ?? '') : undefined,
  )
  const marks = useStudy((s) => (s.mode === 'quiz' ? noMarks : s.marks))
  const path = useStudy((s) => (s.mode === 'pathology' ? disease(s.caseId) : undefined))
  const names = useStudy(shownames),
    blind = useStudy(isBlind),
    pin = useStudy((s) =>
      s.mode === 'pathology' && s.readMode ? s.readPin : s.mode === 'quiz' ? s.quizPin : undefined,
    )
  const pointing = blind || spotting
  const refWindow = useStudy((s) => s.refWindow)
  const nativeStyle = useMaskStyle()
  const dataset = useStudy((s) => s.dataset),
    items = useStudy((s) => s.items)
  const leaders = useStudy((s) => s.leaders),
    [page, pageTo] = useState(0)
  const atlas = useStudy((s) => !s.isLocal && (s.mode === 'explore' || s.mode === 'check'))
  const transferred = atlas && dataset.transferred?.includes(v.window?.presetId ?? '')
  const allowTransfer = useStudy((s) => s.projectLabels)
  const noMask = transferred && !allowTransfer
  const style = noMask ? undefined : nativeStyle
  const match = name === 'match',
    compare = useStudy((s) => s.layout === 'compare')
  const [draft, setDraft] = useState<Mark | null>(null)
  const d = useStudy(
    useShallow((s) => ({
      point: s.point,
      tilt: s.axis === axis ? s.tilt : identityTilt,
      quarter: s.quarter,
      flip: s.flip,
      zoom: s.zoom,
      pan: s.pan,
      ww: match ? s.second.ww : s.ww,
      wl: match ? s.second.wl : s.wl,
      invert: s.invert !== Boolean(v.mono1),
      style,
      selected:
        spotting ||
        noMask ||
        (atlas && !names) ||
        (style && !visibleMask(style, s.selected)) ||
        s.hidden.includes(s.selected) ||
        s.alpha[s.items.find((i) => i.id === s.selected)?.group ?? ''] === 0
          ? 0
          : s.selected,
      hovered: !names || noMask || s.hidden.includes(s.hovered) ? 0 : s.hovered,
      showCross: s.showCross,
    })),
  )
  const current = useStudy((s) => s.axis === axis),
    tool = useStudy((s) => s.tool),
    low = useStudy((s) => s.low)
  const mpr = useStudy((s) => s.layout === 'mpr')
  const core = useCore(low)
  const isCase = useStudy((s) => s.mode === 'cases' && s.caseReady)
  const main = useStudy((s) => s.volume)
  const ref = name === 'reference'
  const f = useMemo(
    () =>
      frame(
        v,
        axis,
        w[0],
        w[1],
        ref && main
          ? {
              ...d,
              ...(path ? (refWindow ?? v.window) : {}),
              point: path ? mapControl(d.point, path, main, v) : relative(d.point, main, v),
              selected: 0,
              hovered: 0,
            }
          : path
            ? { ...d, hovered: 0 }
            : d,
      ),
    [v, axis, w, d, ref, main, path, refWindow],
  )
  const pinHere =
    !ref && pin && Math.abs(dot(sub(pin, f.b.center), f.b.n)) < f.b.step * 0.51 ? toScreen(pin, f) : undefined
  const dpr = low ? 1 : Math.min(devicePixelRatio, 1.65)
  const tags = useMemo(
    () => (leaders && style && !ref ? leaderPage(f, items, lang, style, page) : noLeaders),
    [leaders, style, ref, f, items, lang, page],
  )
  const highlighted = hint?.id === d.hovered ? items.find((it) => it.id === hint.id) : undefined
  useLayoutEffect(() => {
    const el = canvas.current!
    try {
      renderer.current = low ? fastSlice(el, v) : (core?.film(el, name, f) ?? null)
      fail(false)
    } catch (err) {
      if (!low) core?.fallback(err)
      else {
        console.error(err)
        fail(true)
      }
    }
    return () => {
      renderer.current?.dispose()
      renderer.current = null
    }
  }, [v, low, core, name, axis])
  useLayoutEffect(() => {
    if (!f.w || !f.h || !renderer.current) return
    try {
      renderer.current.render(f, dpr)
      if (low) canvas.current!.dataset.drawn = String(f.b.index)
    } catch (error) {
      if (core) core.fallback(error)
      else throw error
    }
  }, [dpr, f, low, core])
  useLayoutEffect(() => {
    if (!f.w || !f.h) return
    const draw = () => {
      drawOverlay(overlay.current!, dpr, f)
      paintLeaders(overlay.current!.getContext('2d')!, tags, f.selected, f.hovered)
      paintMarks(overlay.current!, dpr, f, draft ? [...marks, draft] : marks)
    }
    draw()
    if (low || v.quality === 'full') return
    let current = sourceAt(v.image, f.point)
    return observeSlices(v.image, () => {
      const next = sourceAt(v.image, f.point)
      if (current !== next) {
        current = next
        draw()
      }
    })
  }, [dpr, f, marks, draft, tags, v, low])
  useEffect(() => {
    const container = h.current!
    const scroll = (e: WheelEvent) => {
      e.preventDefault()
      if (e.ctrlKey || e.metaKey) {
        change({ zoom: clamp(get().zoom * Math.exp(-e.deltaY / 420), 0.25, 8) })
        return
      }
      if (e.deltaY) {
        if (get().layout === 'mpr' && get().axis !== axis) get().setAxis(axis)
        step(Math.sign(e.deltaY), axis)
      }
    }
    container.addEventListener('wheel', scroll, { passive: false })
    return () => container.removeEventListener('wheel', scroll)
  }, [axis, h])
  const pos = (e: PointerEvent<HTMLDivElement>): XY => {
    const r = e.currentTarget.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const down = useRef<{ xy: XY; tool: Tool; f: Frame; draft?: Mark } | null>(null)
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const xy = pos(e),
      l = leaderAt(xy, tags)
    const p = l?.point ?? toWorld(xy, f)
    if (linearIndex(p, v) < 0) return
    if (!current && mpr) change({ axis, tilt: [0, 0] })
    if (ref && main) get().move(path ? mapControl(p, path, main, v, true) : relative(p, v, main))
    else {
      get().move(p, !noMask)
      if (blind) change({ readPin: p })
      if (spotting) change({ quizPin: p })
    }
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button > 2 || !e.isPrimary) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const mode = e.button === 2 ? 'window' : e.button === 1 || e.shiftKey ? 'pan' : tool
    const xy = pos(e)
    down.current = { xy, tool: mode, f }
    setHint(null)
    change({ hovered: 0 })
    if (mode === 'select') pick(e)
    else if (mode === 'hu' || mode === 'measure' || mode === 'arrow' || mode === 'note') {
      const a = toWorld(xy, f)
      if (linearIndex(a, v) < 0 || !Number.isFinite(scalar(v, a))) return
      const draw: Mark = { a, b: a, kind: mode, key: markKey(f) }
      down.current.draft = draw
      setDraft(draw)
    }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary) return
    if (down.current) {
      const start = down.current,
        [x, y] = pos(e),
        dx = x - start.xy[0],
        dy = y - start.xy[1],
        g = start.f
      if (start.tool === 'select') pick(e)
      if (start.tool === 'window') {
        const windowing = {
          ww: clamp(g.ww + dx * Math.max(0.00001, g.ww / 150), 0.00001, 1e9),
          wl: clamp(g.wl - dy * Math.max(0.00001, g.ww / 240), -1e9, 1e9),
          presetId: '',
        }
        change(ref && path ? { refWindow: windowing } : match ? { second: windowing } : windowing)
      }
      if (start.tool === 'pan') change({ pan: [g.pan[0] + dx, g.pan[1] + dy] })
      if (start.tool === 'zoom') change({ zoom: clamp(g.zoom * Math.exp(-dy / 140), 0.25, 8) })
      if (start.draft) {
        const b = toWorld([x, y], g)
        if (linearIndex(b, v) >= 0 && Number.isFinite(scalar(v, b))) {
          start.draft = { ...start.draft, b }
          setDraft(start.draft)
        }
      }
      return
    }
    const [x, y] = pos(e),
      s = get()
    const sample = leaderAt([x, y], tags)?.point ?? toWorld([x, y], f)
    const id = ref || blind || !names || noMask ? 0 : labelAt(v, sample)
    const item = s.items.find(
      (it) =>
        it.id === id &&
        !s.hidden.includes(id) &&
        s.alpha[it.group] !== 0 &&
        (!style || visibleMask(style, id)),
    )
    if (s.hovered !== (item?.id || 0)) change({ hovered: item?.id || 0 })
    if (item && shownames(s))
      setHint({
        id,
        pos: [clamp(x + 13, 4, Math.max(4, f.w - 238)), Math.max(4, Math.min(y + 16, f.h - 132))],
        ras: sample.map((n) => n.toFixed(1)).join(' · '),
      })
    else if (hint) setHint(null)
  }
  const end = (commit: boolean) => {
    const draw = down.current?.draft
    if (commit && draw) {
      if (draw.kind === 'note') change({ pending: draw, modal: 'note' })
      else if (blind) change({ marks: get().marks.concat(draw).slice(-20) })
      else updateMarks(get().marks.concat(draw))
    }
    down.current = null
    setDraft(null)
  }
  return (
    <section className={'pane slice ' + (mpr && current ? 'current' : '')} data-pane={name}>
      <PaneTitle
        icon={ScanLine}
        title={
          <span>
            {ref
              ? path
                ? t('Đối chiếu', 'Control') + ' ' + v.modality
                : t('Tham chiếu', 'Reference')
              : isCase
                ? t('CT ca', 'Case CT')
                : v.modality}{' '}
            · {axNames[axis][lang]}
            {d.tilt.some(Boolean) ? t(' nghiêng', ' oblique') : ''}
            {v.resampled ? t(' · Nội suy', ' · Interpolated') : ''}
          </span>
        }
        name={name}
      >
        {compare && <CompareView second={match} />}
        {!blind && !inQuiz && (
          <Button
            label={t('Xuất lát cắt kèm nhãn (PNG)', 'Export labeled slice (PNG)')}
            icon={ImageDown}
            size={16}
            className="export-slice"
            disabled={error}
            onClick={() => exportSlice(canvas.current!, f, tags)}
          />
        )}
        <Button
          label={t('Đường tham chiếu', 'Crosshair')}
          icon={Crosshair}
          size={15}
          active={d.showCross}
          onClick={() => change({ showCross: !d.showCross })}
        />
      </PaneTitle>
      <div
        className={'image-area viewport-element ' + tool}
        tabIndex={pointing && !ref ? 0 : undefined}
        aria-label={
          pointing && !ref
            ? t('Dùng các phím mũi tên rồi Enter để đánh dấu', 'Move with arrows, press Enter to mark')
            : undefined
        }
        role={pointing && !ref ? 'application' : undefined}
        onKeyDown={(e) => {
          if (!pointing || ref) return
          const keys: Record<string, XY> = {
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
          }
          const xy = keys[e.key]
          if (e.key === 'Enter' || e.key === ' ')
            change(spotting ? { quizPin: get().point } : { readPin: get().point })
          else if (xy) {
            const delta = add(scale(f.b.u, xy[0]), scale(f.b.v, xy[1]))
            get().move(limit(add(get().point, scale(delta, e.shiftKey ? 5 : 1)), v))
            change({ showCross: true })
          } else return
          e.stopPropagation()
          e.preventDefault()
        }}
        ref={h}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => end(true)}
        onLostPointerCapture={() => end(false)}
        onPointerLeave={() => {
          setHint(null)
          if (get().hovered) change({ hovered: 0 })
        }}
      >
        <canvas
          key={low ? 'cpu' : 'gpu'}
          className="scan cornerstone-canvas"
          ref={canvas}
          aria-label={v.modality + ' ' + axNames[axis][lang] + ' ' + (f.b.index + 1)}
          data-index={f.b.index}
          data-modality={v.modality}
          data-resampled={String(!!v.resampled)}
          data-inverted={String(d.invert)}
          data-units={units(v)}
          data-width={Math.round(f.ww)}
          data-level={Math.round(f.wl)}
          data-highlight={f.selected}
          data-hover={f.hovered}
          data-layer={f.style?.mode}
          data-leaders={tags.entries.map((x) => x.id).join(',')}
        />
        <canvas
          className="overlay"
          ref={overlay}
          aria-hidden
          data-marks={marks.filter((m) => m.key === markKey(f)).length}
        />
        {pinHere && <span className="read-pin" style={{ left: pinHere[0], top: pinHere[1] }} aria-hidden />}
        {names && highlighted && hint && (
          <span role="tooltip" className="tip slice-tip" style={{ left: hint.pos[0], top: hint.pos[1] }}>
            <b>{highlighted[lang]}</b>
            {highlighted.latin && <span>{highlighted.latin}</span>}
            {atlas && (
              <small>
                {getGroups(dataset).find((g) => g.id === highlighted.group)?.[lang]} · #{highlighted.id}
              </small>
            )}
            {atlas && <span className="num">RAS {hint.ras} mm</span>}
          </span>
        )}
        {error && (
          <p role="alert" className="failure">
            {t(
              'Không đủ bộ nhớ đồ họa hoặc WebGL 2 không khả dụng. Thử tải lại.',
              'GPU memory or WebGL 2 unavailable. Try reloading.',
            )}
          </p>
        )}
      </div>
      {prompt !== undefined && (
        <button className="drill-return" id="return-drill" onClick={() => change({ right: true })}>
          <span>{prompt || t('Tự đọc', 'Self-read')}</span>
          {pin ? t('Đã đặt điểm', 'Point set') : t('Mở câu hỏi', 'Question')} <ChevronRight size={15} />
        </button>
      )}
      {tags.pages > 1 && (
        <button
          className="label-pages"
          title={t('Trang chú thích tiếp', 'Next label page')}
          onClick={() => pageTo((tags.page + 1) % tags.pages)}
        >
          {tags.page + 1} / {tags.pages}
          <ChevronRight size={13} />
        </button>
      )}
      {transferred && (
        <span className="transfer-note">
          {t('T2 · Nhãn từ T1 có thể lệch', 'T2 · T1 labels may differ')}
          <button
            className="project-labels"
            aria-pressed={allowTransfer}
            onClick={() => change({ projectLabels: !allowTransfer, hovered: 0, labels: true })}
          >
            {allowTransfer ? t('Ẩn nhãn chiếu', 'Hide projection') : t('Chiếu nhãn T1', 'Project T1 labels')}
          </button>
        </span>
      )}
    </section>
  )
}
export function useSize() {
  const ref = useRef<HTMLDivElement>(null)
  const [size, set] = useState<XY>([0, 0])
  useLayoutEffect(() => {
    const el = ref.current!
    const resize = () => {
      const x = el.clientWidth,
        y = el.clientHeight
      set((old) => (old[0] === x && old[1] === y ? old : [x, y]))
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()
    return () => ro.disconnect()
  }, [])
  return [size, ref] as const
}
