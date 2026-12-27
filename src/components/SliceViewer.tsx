import { useEffect, useLayoutEffect, useState, useRef, useMemo } from 'react'
import type { PointerEvent } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { ScanLine, Crosshair, ImageDown } from 'lucide-react'
import { axNames } from '../lib/catalog'
import { step, change, get, shownames, useStudy, useText, isBlind } from '../stores/study'
import type { Tool } from '../stores/study'
import { identityTilt, linearIndex, clamp, relative, dot, sub, limit, add, scale } from '../lib/space'
import { disease, mapControl } from '../lib/pathology'
import type { Axis } from '../lib/space'
import { labelAt, scalar, units } from '../lib/volume'
import type { Volume } from '../lib/volume'
import { createRenderer, frame, toWorld, toScreen } from '../lib/reslice'
import { fastSlice } from '../lib/fast'
import type { XY } from '../lib/reslice'
import { drawOverlay } from '../lib/overlay'
import { markKey, paintMarks } from '../lib/marks'
import type { Mark } from '../lib/marks'
import type { Frame } from '../lib/reslice'
import { Button, PaneTitle, Tooltip } from './ui'
import CompareView from './CompareView'
import { updateMarks } from '../stores/annotations'
import { exportSlice } from '../lib/exportSlice'

export type SliceProps = { v: Volume; axis: Axis; name: string }
export default function SliceViewer({ v, axis, name }: SliceProps) {
  const lang = useStudy((s) => s.lang),
    t = useText()
  const [w, h] = useSize()
  const overlay = useRef<HTMLCanvasElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<ReturnType<typeof createRenderer> | null>(null)
  const [error, fail] = useState(false),
    [hint, setHint] = useState<{ name: string; pos: XY } | null>(null)
  const marks = useStudy((s) => s.marks)
  const path = useStudy((s) => (s.mode === 'pathology' ? disease(s.caseId) : undefined))
  const names = useStudy(shownames),
    blind = useStudy(isBlind),
    pin = useStudy((s) => (s.mode === 'pathology' && s.readMode ? s.readPin : undefined))
  const refWindow = useStudy((s) => s.refWindow)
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
      selected:
        s.hidden.includes(s.selected) || s.alpha[s.items.find((i) => i.id === s.selected)?.group ?? ''] === 0
          ? 0
          : s.selected,
      hovered: s.hidden.includes(s.hovered) ? 0 : s.hovered,
      showCross: s.showCross,
    })),
  )
  const current = useStudy((s) => s.axis === axis),
    tool = useStudy((s) => s.tool),
    low = useStudy((s) => s.low)
  const mpr = useStudy((s) => s.layout === 'mpr')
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
  useLayoutEffect(() => {
    const el = canvas.current!
    try {
      renderer.current = low ? fastSlice(el, v) : createRenderer(el, v)
      fail(false)
    } catch (err) {
      if (!low) change({ low: true })
      else {
        console.error(err)
        fail(true)
      }
    }
    return () => {
      renderer.current?.dispose()
      renderer.current = null
    }
  }, [v, low])
  useLayoutEffect(() => {
    if (!f.w || !f.h || !renderer.current) return
    renderer.current.render(f, dpr)
    canvas.current!.dataset.drawn = String(f.b.index)
  }, [dpr, f, low])
  useLayoutEffect(() => {
    if (!f.w || !f.h) return
    drawOverlay(overlay.current!, dpr, f)
    paintMarks(overlay.current!, dpr, f, draft ? [...marks, draft] : marks)
  }, [dpr, f, marks, draft])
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
    const p = toWorld(pos(e), f)
    if (linearIndex(p, v) < 0) return
    if (!current && mpr) change({ axis, tilt: [0, 0] })
    if (ref && main) get().move(path ? mapControl(p, path, main, v, true) : relative(p, v, main))
    else {
      get().move(p, true)
      if (blind) change({ readPin: p })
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
    const id = ref || blind ? 0 : labelAt(v, toWorld([x, y], f))
    const item = s.items.find((it) => it.id === id && !s.hidden.includes(id) && s.alpha[it.group] !== 0)
    if (s.hovered !== (item?.id || 0)) change({ hovered: item?.id || 0 })
    if (item && shownames(s))
      setHint({ name: item[lang], pos: [clamp(x + 10, 4, f.w - 166), Math.min(y + 14, f.h - 42)] })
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
        {!blind && (
          <Button
            label={t('Xuất lát cắt kèm nhãn (PNG)', 'Export labeled slice (PNG)')}
            icon={ImageDown}
            size={16}
            className="export-slice"
            disabled={error}
            onClick={() => exportSlice(canvas.current!, f)}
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
        className={'image-area ' + tool}
        tabIndex={blind && !ref ? 0 : undefined}
        aria-label={
          blind && !ref
            ? t('Dùng các phím mũi tên rồi Enter để đánh dấu', 'Move with arrows, press Enter to mark')
            : undefined
        }
        role={blind && !ref ? 'application' : undefined}
        onKeyDown={(e) => {
          if (!blind || ref) return
          const keys: Record<string, XY> = {
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
          }
          const xy = keys[e.key]
          if (e.key === 'Enter' || e.key === ' ') change({ readPin: get().point })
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
          className="scan"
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
        />
        <canvas
          className="overlay"
          ref={overlay}
          aria-hidden
          data-marks={marks.filter((m) => m.key === markKey(f)).length}
        />
        {pinHere && <span className="read-pin" style={{ left: pinHere[0], top: pinHere[1] }} aria-hidden />}
        {names && !!d.hovered && hint && <Tooltip name={hint.name} x={hint.pos[0]} y={hint.pos[1]} />}
        {error && (
          <p role="alert" className="failure">
            {t(
              'Không đủ bộ nhớ đồ họa hoặc WebGL 2 không khả dụng. Thử tải lại.',
              'GPU memory or WebGL 2 unavailable. Try reloading.',
            )}
          </p>
        )}
      </div>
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
