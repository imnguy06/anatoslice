import { lazy, Suspense, useState, Component } from 'react'
import type { ReactNode, PointerEvent, CSSProperties } from 'react'
import { activeVolume, change, get, otherWindow, useStudy, useText } from '../stores/study'
import { axes, clamp } from '../lib/space'
import type { Axis } from '../lib/space'
import type { Volume } from '../lib/volume'
import SliceViewer from './SliceViewer'
import Radiograph from './Radiograph'
import type { Layout } from '../stores/study'
const Viewer3D = lazy(() => import('./Viewer3D'))

class SafeViewer extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? (
      <div role="alert" className="empty">
        WebGL 2: Không mở được khung xem. / Unable to render.
        <button onClick={() => location.reload()}>Tải lại / Reload</button>
      </div>
    ) : (
      this.props.children
    )
  }
}
type SplitProps = {
  row?: boolean
  label: string
  value: number
  set: (x: number) => void
  min: number
  max: number
  panel?: 'left' | 'right'
}
export function Divider({ row = false, label, value, set, min, max, panel }: SplitProps) {
  const adjust = (n: number) => set(clamp(Math.round(n), min, max))
  const start = (e: PointerEvent) => {
    e.preventDefault()
    const root = e.currentTarget.parentElement!.getBoundingClientRect()
    const handle = e.currentTarget.getBoundingClientRect()
    const base = panel ? (panel === 'left' ? handle.x - root.x : root.right - handle.x) : value
    const move = (m: globalThis.PointerEvent) => {
      if (panel) adjust(base + (m.clientX - e.clientX) * (panel === 'right' ? -1 : 1))
      else adjust((row ? (m.clientY - root.y) / root.height : (m.clientX - root.x) / root.width) * 100)
    }
    const stop = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
  }
  return (
    <div
      className={'divider ' + (row ? 'row' : 'col') + (panel ? ' panel-d' : '')}
      onPointerDown={start}
      role="separator"
      aria-label={label}
      aria-orientation={row ? 'horizontal' : 'vertical'}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (!['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].includes(e.key)) return
        e.preventDefault()
        e.stopPropagation()
        adjust(
          value +
            (panel ? 10 : 2) *
              (panel === 'right' ? -1 : 1) *
              (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1),
        )
      }}
    />
  )
}
export default function Panes({ v }: { v: Volume }) {
  const t = useText(),
    layout = useStudy((s) => s.layout),
    axis = useStudy((s) => s.axis)
  const order = useStudy((s) => s.order),
    max = useStudy((s) => s.max)
  const mpr = layout === 'mpr'
  const first = useStudy((s) => activeVolume(s))!
  const second = useStudy((s) => activeVolume(s, true))!
  const ref = useStudy((s) => (s.mode === 'cases' && s.caseReady ? s.referenceVolume : undefined))
  const normal: string[] =
    layout === 'projection'
      ? v.model
        ? ['3d', 'projection']
        : ['projection']
      : layout === 'compare'
        ? ['slice', 'match']
        : v.model
          ? mpr
            ? ['3d', ...axes]
            : ref
              ? ['3d', 'slice', 'reference']
              : ['3d', 'slice']
          : mpr
            ? [...axes]
            : ['slice']
  const triplet = !!ref && layout === 'pair'
  const keys = order.length === normal.length && normal.every((x) => order.includes(x)) ? order : normal
  const [x, setX] = useState(50),
    [y, setY] = useState(50)
  const swap = (a: string, b: string) => {
    if (!a || a === b || !keys.includes(a)) return
    change({ order: keys.map((k) => (k === a ? b : k === b ? a : k)) })
  }
  return (
    <div
      className={
        'panes ' +
        (max || normal.length === 1 ? 'max' : triplet ? 'triplet' : layout) +
        (v.model ? '' : ' local')
      }
      style={{ '--x': (triplet ? x * 0.6667 : x) + '%', '--y': y + '%' } as CSSProperties}
    >
      {keys.map((k) => (
        <div
          key={k}
          className={'slot ' + (max && max !== k ? 'minimized' : '')}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes('application/x-pane')) e.preventDefault()
          }}
          onDrop={(e) => {
            const other = e.dataTransfer.getData('application/x-pane')
            if (other) {
              e.preventDefault()
              swap(other, k)
            }
          }}
        >
          <SafeViewer>
            {k === 'projection' ? (
              <Radiograph v={v} />
            ) : k === '3d' ? (
              <Suspense fallback={<div className="skeleton" />}>
                <Viewer3D key={v.key} v={v} />
              </Suspense>
            ) : (
              <SliceViewer
                v={k === 'reference' ? ref! : k === 'match' ? second : first}
                name={k}
                axis={mpr ? (k as Axis) : axis}
              />
            )}
          </SafeViewer>
        </div>
      ))}
      {!max && normal.length > 1 && (
        <Divider
          label={t('Độ rộng khung', 'Pane width')}
          min={triplet ? 18 : 25}
          max={triplet ? 50 : 75}
          value={triplet ? x * 0.6667 : x}
          set={(n) => setX(triplet ? n * 1.5 : n)}
        />
      )}
      {!max && normal.length > 1 && (
        <Divider row label={t('Độ cao khung', 'Pane height')} min={27} max={73} value={y} set={setY} />
      )}
    </div>
  )
}
export function setLayout(layout: Layout) {
  if (get().layout !== layout) {
    const s = get()
    if (
      layout === 'projection' &&
      (!s.volume?.hu ||
        s.volume.quality !== 'full' ||
        s.volume.partner ||
        s.mode === 'quiz' ||
        s.mode === 'cases')
    )
      return
    const second =
      layout === 'compare' && !s.volume?.partner && s.presetId === s.second.presetId
        ? otherWindow(s.presetId)
        : s.second
    change({
      layout,
      max: '',
      order: [],
      second,
      ...(s.layout === 'projection' || layout === 'projection'
        ? {
            zoom: 1,
            pan: [0, 0],
            tool: 'select',
            hovered: 0,
            flip: false,
            quarter: 0,
          }
        : {}),
    })
  }
}
