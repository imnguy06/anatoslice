import type * as T from 'three'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { PointerEvent as PointEvent } from 'react'
import {
  Box,
  Layers2,
  Eye,
  EyeOff,
  ChevronsUpDown,
  FlipVertical2,
  RotateCw,
  RotateCcw,
  MapPin,
} from 'lucide-react'
import { change, coalesce, get, step, shownames, useStudy, useText } from '../stores/study'
import { unpackMesh, vec } from '../lib/mesh'
import type { Part } from '../lib/mesh'
import { add, scale, clamp, plane, unproject, voxelToWorld } from '../lib/space'
import { navigateTo } from '../stores/section'
import type { V, Angles, Plane } from '../lib/space'
import type { Volume } from '../lib/volume'
import { labelAt } from '../lib/volume'
import { Button, Pop, PaneTitle, Tooltip } from './ui'
import ModelCanvas from './CpuModel'

type Camera = T.OrthographicCamera
type Projection = { cam: Camera; w: number; h: number }
type XY = [number, number]
const project3 = (p: V, { cam, w, h }: Projection): XY => {
  const r = vec(p).project(cam)
  return [(1 + r.x) * 0.5 * w, (1 - r.y) * 0.5 * h]
}
function Overlay({ proj, b }: { proj: Projection; b: Plane }) {
  const t = useText(),
    point = useStudy((s) => s.point),
    showPoint = useStudy((s) => s.showMarker)
  const items = useStudy((s) => s.items),
    visible = useStudy((s) => s.planeVisible),
    lang = useStudy((s) => s.lang)
  const names = useStudy(shownames),
    selected = useStudy((s) => s.selected)
  const onLabel = useStudy(
    (s) => s.volume && labelAt(s.volume, s.point) === s.selected && !s.hidden.includes(s.selected),
  )
  const name = names && onLabel ? items.find((s) => s.id === selected)?.[lang] : ''
  const pins = useStudy((s) =>
    s.mode === 'explore' && s.landmarks && shownames(s) ? s.dataset.landmarks : undefined,
  )
  const xy = (x: number, y: number) => project3(unproject((x * b.width) / 2, (y * b.height) / 2, b), proj)
  const pts = [xy(-1, -1), xy(1, -1), xy(1, 1), xy(-1, 1)]
  const [x, y] = project3(point, proj)
  const corners = pts.map((xy) => xy.join(',')).join(' ')
  const origin = project3(b.center, proj),
    tip = project3(add(b.center, scale(b.n, b.step)), proj)
  const axis = [tip[0] - origin[0], tip[1] - origin[1]]
  const denom = axis[0] ** 2 + axis[1] ** 2
  const onStart = (e: PointEvent, mode: 'slide' | 0 | 1) => {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    const start = [e.clientX, e.clientY],
      base = get().tilt,
      index = b.index
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)
    const apply = coalesce((px: number, py: number) => {
      const dx = px - start[0],
        dy = py - start[1]
      if (mode === 'slide') {
        const delta = denom < 0.08 ? -dy : (axis[0] * dx + axis[1] * dy) / denom
        get().setSlice(Math.round(index + delta))
      } else {
        const tilt: Angles = [...base]
        tilt[mode] = clamp(Math.round(base[mode] + (mode ? dx : -dy) * 0.45), -80, 80)
        change({ tilt, frameTime: performance.now() })
      }
    })
    const onMove = (m: PointerEvent) => apply(m.clientX, m.clientY)
    const done = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', done)
      window.removeEventListener('pointercancel', done)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', done)
    window.addEventListener('pointercancel', done)
  }
  const center = project3(b.mid, proj)
  const tagX = clamp(x + 36, 8, Math.max(8, proj.w - 165)),
    tagY = clamp(y - 72, 12, proj.h - 36)
  const handle = (pos: XY, mode: 'slide' | 0 | 1) => {
    const a = mode === 'slide'
    const title = a
      ? t('Kéo mặt cắt · ↑ ↓', 'Drag plane · ↑ ↓')
      : t('Kéo để nghiêng', 'Drag to tilt') + ' ' + (mode ? 'V' : 'U')
    return (
      <button
        className={'handle ' + (a ? 'slide' : 'tilt')}
        aria-label={title}
        data-handle={mode}
        title={title}
        style={{ left: clamp(pos[0], 13, proj.w - 13), top: clamp(pos[1], 13, proj.h - 13) }}
        onPointerDown={(e) => onStart(e, mode)}
        onKeyDown={(e) => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
          e.stopPropagation()
          const shift = ['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : -1
          if (mode === 'slide') step(shift)
          else {
            const tilt: Angles = [...get().tilt]
            tilt[mode] = clamp(tilt[mode] + shift, -80, 80)
            change({ tilt })
          }
        }}
      >
        {a ? <ChevronsUpDown size={18} /> : mode === 0 ? <RotateCcw size={13} /> : <RotateCw size={13} />}
      </button>
    )
  }
  const markerInView = x >= 0 && y >= 0 && x <= proj.w && y <= proj.h
  return (
    <div className="overlay3">
      <svg width="100%" height="100%" className="projected">
        {visible && (
          <g>
            <polygon points={corners} stroke="#43ceb5" strokeWidth="1.4" fill="none" />
            <polygon
              points={corners}
              stroke="transparent"
              strokeWidth="15"
              fill="none"
              style={{ pointerEvents: 'stroke', cursor: 'ns-resize', touchAction: 'none' }}
              onPointerDown={(e) => onStart(e, 'slide')}
            />
            {pts.map(([a, b], i) => (
              <rect
                key={i}
                x={a - 2.5}
                y={b - 2.5}
                width="5"
                height="5"
                rx=".8"
                fill="#9ff1dc"
                stroke="#1a9582"
              />
            ))}
          </g>
        )}
        {showPoint && markerInView && (
          <g>
            {name && (
              <path
                d={'M' + x + ' ' + y + ' L' + (tagX - 9) + ' ' + (tagY + 12) + ' h10'}
                fill="none"
                stroke="#bcefe4"
                strokeWidth="1.2"
              />
            )}
            <circle cx={x} cy={y} r="6.5" stroke="#e4fffa" strokeWidth="1.5" fill="#102c27" />
            <circle cx={x} cy={y} r="3" fill="#50dcc1" />
          </g>
        )}
        <g transform={'translate(46 ' + (proj.h - 48) + ')'} className="compass">
          {(
            [
              [1, 0, 0],
              [0, 1, 0],
              [0, 0, 1],
            ] as V[]
          ).map((v, i) => {
            const [a, b2] = project3(add(b.mid, v), proj),
              dx = (a - center[0]) / proj.cam.zoom,
              dy = (b2 - center[1]) / proj.cam.zoom
            return (
              <g key={i}>
                <line x2={dx * 24} y2={dy * 24} stroke={i === 2 ? '#45cbb5' : '#9eaab2'} strokeWidth="1.5" />
                <text textAnchor="middle" x={dx * 34} y={dy * 34 + 4}>
                  {'RAS'[i]}
                </text>
              </g>
            )
          })}
          <circle r="2" fill="#ced7d8" />
        </g>
      </svg>
      {showPoint && name && markerInView && (
        <span style={{ left: tagX, top: tagY }} className="marker-label">
          {name}
        </span>
      )}
      {pins?.map((m, i) => {
        const [mx, my] = project3(voxelToWorld(m.point, b.g), proj)
        if (mx < 0 || my < 0 || mx > proj.w || my > proj.h) return null
        return (
          <button
            key={m.id}
            title={m[lang] + ' ≈'}
            aria-label={m[lang]}
            data-pin={m.id}
            className="surface-mark"
            style={{ left: mx, top: my }}
            onClick={() => navigateTo(m)}
          >
            {i + 1}
          </button>
        )
      })}
      {pins?.length && (
        <div className="surface-index">
          <span>{t('Mốc bề mặt · Xấp xỉ', 'Surface · Approximate')}</span>
          {pins.map((m, i) => (
            <button onClick={() => navigateTo(m)} key={m.id}>
              {i + 1}. {m[lang]}
            </button>
          ))}
        </div>
      )}
      {visible && (
        <>
          {handle(xy(0, -1), 'slide')}
          {handle(xy(-1, 0), 0)}
          {handle(xy(1, 0), 1)}
        </>
      )}
    </div>
  )
}
export default function Viewer3D({ v }: { v: Volume }) {
  const hasPins = useStudy(
    (s) => s.mode === 'explore' && s.layout !== 'projection' && !!s.dataset.landmarks?.length,
  )
  const markers = useStudy((s) => s.landmarks && shownames(s))
  const t = useText(),
    point = useStudy((s) => s.point),
    tilt = useStudy((s) => s.tilt),
    axis = useStudy((s) => s.axis)
  const clip = useStudy((s) => s.clip),
    planeVisible = useStudy((s) => s.planeVisible)
  const [parts, setParts] = useState<Part[]>([]),
    [failed, fail] = useState(false)
  const [proj, setProj] = useState<Projection>(),
    [cursor, setCursor] = useState<XY>([0, 0])
  const low = useStudy((s) => s.low)
  const hover = useStudy(
    (s) =>
      shownames(s) &&
      !(s.hovered === s.selected && s.showMarker && labelAt(v, s.point) === s.selected) &&
      s.items.find((i) => i.id === s.hovered)?.[s.lang],
  )
  const b = useMemo(() => plane(v, point, axis, tilt), [v, point, axis, tilt])
  const onFrame = useCallback((p: Projection) => setProj(p), [])
  useEffect(() => {
    if (!v.model) return
    let live = true
    unpackMesh(v.model)
      .then((m) => {
        if (live) {
          setParts(m)
          change({ ready: true })
        }
      })
      .catch(() => {
        if (live) fail(true)
      })
    return () => {
      live = false
    }
  }, [v.model])
  const cutModes = {
    context: t('Bán trong', 'Ghost'),
    cut: t('Cắt hẳn', 'Cut away'),
    solid: t('Nguyên khối', 'Intact'),
  }
  return (
    <section className="pane viewer3" data-pane="3d">
      <PaneTitle
        title={
          <span>
            {v.meta?.illustration ? t('Minh họa 3D', '3D illustration') : t('Mô hình 3D', '3D model')}
          </span>
        }
        name="3d"
        icon={Box}
      >
        {!v.meta?.illustration && (
          <>
            <Pop icon={Layers2} label={t('Kiểu cắt', 'Clipping')} text={cutModes[clip]} side="end">
              {(Object.keys(cutModes) as (keyof typeof cutModes)[]).map((k) => (
                <Button key={k} label={cutModes[k]} active={clip === k} onClick={() => change({ clip: k })}>
                  {cutModes[k]}
                </Button>
              ))}
              <Button
                icon={FlipVertical2}
                label={t('Đảo phía cắt', 'Reverse cut')}
                onClick={() => change({ cutSide: get().cutSide === 1 ? -1 : 1 })}
              >
                {t('Đảo phía cắt', 'Reverse cut')}
              </Button>
            </Pop>
            {hasPins && (
              <Button
                icon={MapPin}
                id="surface-toggle"
                size={15}
                label={t('Mốc giải phẫu bề mặt (xấp xỉ)', 'Surface landmarks (approximate)')}
                active={markers}
                onClick={() => change({ landmarks: !markers, labels: true })}
              />
            )}
            <Button
              label={t('Ẩn hoặc hiện mặt cắt', 'Toggle plane')}
              icon={planeVisible ? Eye : EyeOff}
              size={16}
              onClick={() => change({ planeVisible: !planeVisible })}
            />
          </>
        )}
        <Button
          label={t('Đặt lại góc nhìn', 'Reset camera')}
          icon={RotateCcw}
          size={15}
          onClick={() => change({ resetTick: get().resetTick + 1 })}
        />
      </PaneTitle>
      <div
        className="stage3 viewport-element"
        onContextMenu={(e) => e.preventDefault()}
        onPointerLeave={() => {
          change({ hovered: 0 })
          setCursor([0, 0])
        }}
        onPointerMove={(e) => {
          if (!get().hovered || e.buttons) return
          const rect = e.currentTarget.getBoundingClientRect()
          setCursor([clamp(e.clientX - rect.left + 10, 5, rect.width - 174), e.clientY - rect.top + 14])
        }}
      >
        <ModelCanvas key={low ? 'cpu' : 'gpu'} v={v} parts={parts} b={b} onFrame={onFrame} low={low} />
        {proj && <Overlay proj={proj} b={b} />}
        {hover && cursor[0] > 0 && <Tooltip name={hover} x={cursor[0]} y={cursor[1]} />}
        {!v.meta?.illustration && (
          <div className="angles">
            U {tilt[0]}° &nbsp; V {tilt[1]}°
          </div>
        )}
        {failed && <span className="failure">{t('Không mở được mô hình', 'Unable to decode model')}</span>}
      </div>
    </section>
  )
}
