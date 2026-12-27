import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { OrbitControls, DragControls } from '@react-three/drei'
import type { OrbitControls as Orbit } from 'three-stdlib'
import * as T from 'three'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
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
import { capVertex, capFragment, maskTexture, lut, rotation, unpackMesh, vec } from '../lib/mesh'
import type { Part } from '../lib/mesh'
import { add, sub, dot, scale, clamp, midpoint, bounds, plane, unproject, voxelToWorld } from '../lib/space'
import { navigateTo } from '../stores/section'
import type { V, Angles, Plane } from '../lib/space'
import type { Volume } from '../lib/volume'
import { labelAt } from '../lib/volume'
import { Button, Pop, PaneTitle, Tooltip } from './ui'
import CpuModel from './CpuModel'

type Camera = T.OrthographicCamera
type Projection = { cam: Camera; w: number; h: number }
type XY = [number, number]
const project3 = (p: V, { cam, w, h }: Projection): XY => {
  const r = vec(p).project(cam)
  return [(1 + r.x) * 0.5 * w, (1 - r.y) * 0.5 * h]
}
const vec3 = (v: T.Vector3): V => v.toArray() as V
function CameraRig({ v, onFrame }: { v: Volume; onFrame: (p: Projection) => void }) {
  const controls = useRef<Orbit>(null)
  const { camera, size, invalidate } = useThree()
  const cam = camera as Camera
  const reset = useStudy((s) => s.resetTick),
    focus = useStudy((s) => s.focusTick)
  const flying = useRef<{ from: T.Vector3; to: T.Vector3; zoom: number; t0: number } | null>(null)
  const mid = useMemo(() => vec(midpoint(v)), [v])
  const last = useRef('')
  const fit = Math.min(size.width / (bounds(v)[0] * 1.215), size.height / (bounds(v)[2] * 1.28))
  useLayoutEffect(() => {
    cam.up.set(0, 0, 1)
    cam.position.copy(mid).add(new T.Vector3(194, 820, 305))
    cam.zoom = fit
    cam.lookAt(mid)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    controls.current?.target.copy(mid)
    controls.current?.update()
    flying.current = null
    invalidate()
  }, [mid, reset, fit, cam, invalidate])
  const lastFocus = useRef(focus)
  useLayoutEffect(() => {
    if (lastFocus.current === focus || !controls.current) return
    lastFocus.current = focus
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    flying.current = {
      from: controls.current.target.clone(),
      to: vec(get().point),
      zoom: cam.zoom,
      t0: performance.now() - (motion ? 500 : 0),
    }
    invalidate()
  }, [focus, invalidate, cam])
  useFrame(() => {
    const fly = flying.current,
      o = controls.current
    if (fly && o) {
      const t = clamp((performance.now() - fly.t0) / 200, 0, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      const target = fly.from.clone().lerp(fly.to, eased)
      cam.position.add(target.clone().sub(o.target))
      o.target.copy(target)
      cam.zoom = T.MathUtils.lerp(fly.zoom, fit * 1.35, eased)
      cam.updateProjectionMatrix()
      o.update()
      if (t < 1) invalidate()
      else flying.current = null
    }
    cam.updateMatrixWorld()
    const key = cam.matrixWorld.elements.join(',') + ':' + cam.zoom + ':' + size.width + ':' + size.height
    if (last.current !== key) {
      last.current = key
      onFrame({ cam: cam.clone(), w: size.width, h: size.height })
    }
  })
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.22}
      onStart={() => {
        flying.current = null
      }}
      minZoom={fit * 0.4}
      maxZoom={fit * 6}
      zoomSpeed={0.88}
      rotateSpeed={0.78}
      touches={{ ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_PAN }}
      mouseButtons={{ LEFT: T.MOUSE.ROTATE, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.PAN }}
    />
  )
}
function Parts({ parts, b }: { parts: Part[]; b: Plane }) {
  const items = useStudy((s) => s.items),
    clip = useStudy((s) => s.clip),
    side = useStudy((s) => s.cutSide)
  const alpha = useStudy((s) => s.alpha),
    hidden = useStudy((s) => s.hidden)
  const hovered = useStudy((s) => s.hovered),
    selected = useStudy((s) => s.selected)
  const dim = useStudy(
    (s) =>
      s.lock &&
      !!s.selected &&
      shownames(s) &&
      (s.mode === 'explore' || s.mode === 'check') &&
      !s.hidden.includes(s.selected),
  )
  const c = useMemo(() => {
    const p = new T.Plane().setFromNormalAndCoplanarPoint(vec(b.n).multiplyScalar(side), vec(b.center))
    return [[p], [p.clone().negate()]]
  }, [b, side])
  const visible = (p: V) => clip !== 'cut' || dot(sub(p, b.center), b.n) * side >= -0.1
  return (
    <group>
      <hemisphereLight args={['#fffcf9', '#666575', 1.2]} />
      <directionalLight position={[420, 750, 870]} intensity={1.68} color="#fff6ef" />
      <directionalLight position={[-360, 240, 250]} intensity={0.57} color="#e8f3ff" />
      <directionalLight position={[85, -200, 560]} intensity={1.6} />
      {parts.map(({ geometry, id }) => {
        const item = items.find((s) => s.id === id)
        if (!item || hidden.includes(id)) return null
        const opacity = alpha[item.group] ?? 1,
          active = id === selected,
          hot = hovered === id
        if (!opacity) return null
        const a = active || hot ? Math.max(0.85, opacity) : opacity * (dim ? 0.43 : 1)
        // A translucent foreground (e.g. ribs) should not steal a click from
        // a solid organ on the same ray. Match the CPU depth picker.
        const stronger = (hits: ThreeEvent<MouseEvent>['intersections']) =>
          opacity < 0.5 &&
          !active &&
          hits.some((hit) => hit.object.userData.pickAlpha >= 0.5 && visible(vec3(hit.point)))
        const emission = hot
          ? '#237668'
          : active
            ? item.dataset === 'thorax'
              ? '#7b3d25'
              : '#0c4b41'
            : '#000000'
        return (
          <group
            key={id}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              if (e.delta > 4 || e.button !== 0 || !visible(vec3(e.point)) || stronger(e.intersections))
                return
              e.stopPropagation()
              get().move(vec3(e.point), true, id)
            }}
            onPointerMove={(e: ThreeEvent<PointerEvent>) => {
              if (e.buttons || !visible(vec3(e.point)) || stronger(e.intersections)) return
              e.stopPropagation()
              if (get().hovered !== id) change({ hovered: id })
            }}
            onPointerOut={() => {
              if (get().hovered === id) change({ hovered: 0 })
            }}
          >
            <mesh
              geometry={geometry}
              userData={{ pickAlpha: active ? 1 : opacity }}
              renderOrder={a === 1 ? 0 : 3}
            >
              <meshPhongMaterial
                color={item.color}
                side={T.DoubleSide}
                forceSinglePass
                clippingPlanes={clip === 'solid' ? null : c[0]}
                shininess={20}
                specular="#25282b"
                transparent={a < 1}
                depthWrite={a === 1}
                opacity={a}
                emissive={emission}
                emissiveIntensity={hot ? 0.7 : 1}
              />
            </mesh>
            {clip === 'context' && (
              <mesh
                geometry={geometry}
                userData={{ pickAlpha: active ? 1 : opacity }}
                renderOrder={active ? 6 : a < 1 ? 5 : 4}
              >
                <meshPhongMaterial
                  color={item.color}
                  side={T.FrontSide}
                  shininess={22}
                  specular="#29272a"
                  clippingPlanes={c[1]}
                  transparent
                  depthWrite={false}
                  opacity={a * (active || hot ? 0.94 : 0.64)}
                  emissive={emission}
                />
              </mesh>
            )}
          </group>
        )
      })}
    </group>
  )
}
function Section({ v, b }: { v: Volume; b: Plane }) {
  const items = useStudy((s) => s.items),
    hidden = useStudy((s) => s.hidden),
    alpha = useStudy((s) => s.alpha)
  const clip = useStudy((s) => s.clip),
    selected = useStudy((s) => s.selected)
  const visible = useStudy((s) => s.planeVisible)
  const map = useMemo(() => maskTexture(v), [v])
  const colors = useMemo(() => lut(items, hidden, alpha, selected), [items, hidden, alpha, selected])
  useEffect(() => () => map.dispose(), [map])
  useEffect(() => () => colors.dispose(), [colors])
  const params = useMemo(
    () => ({
      mask: { value: map },
      colors: { value: colors },
      spacing: { value: vec(v.spacing) },
      dims: { value: vec(v.dims) },
      cut: { value: clip === 'solid' ? 0 : 1 },
    }),
    [map, colors, v, clip],
  )
  const q = rotation(b)
  const drag = useRef({ p: b.index, moving: false })
  const move = useMemo(() => coalesce((i: number) => get().setSlice(i)), [])
  useEffect(() => () => move.cancel(), [move])
  // Drei translates in the camera plane. Project its motion on n for arbitrary obliques.
  if (!visible) return null
  return (
    <DragControls
      autoTransform={false}
      onDragStart={() => {
        drag.current = { p: b.index, moving: false }
      }}
      onDrag={(_m, _d, _w, delta) => {
        const d = dot(vec3(new T.Vector3().setFromMatrixPosition(delta)), b.n)
        if (Math.abs(d) > 0.5) drag.current.moving = true
        move(Math.round(drag.current.p + d / b.step))
      }}
    >
      <mesh
        position={b.center}
        quaternion={q}
        renderOrder={2}
        onClick={(e) => {
          if (e.delta > 4 || e.button !== 0) return
          const p = vec3(e.point),
            id = labelAt(v, p)
          if (id && !get().hidden.includes(id)) {
            e.stopPropagation()
            get().move(p, true, id)
          }
        }}
      >
        <planeGeometry args={[b.width, b.height]} />
        <shaderMaterial
          transparent
          side={T.DoubleSide}
          forceSinglePass
          depthWrite={false}
          uniforms={params}
          vertexShader={capVertex}
          fragmentShader={capFragment}
        />
      </mesh>
    </DragControls>
  )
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
        className="stage3"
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
        {low ? (
          <CpuModel v={v} parts={parts} b={b} onFrame={onFrame} />
        ) : (
          <Canvas
            orthographic
            frameloop="demand"
            dpr={[1, 1.55]}
            camera={{ near: 0.5, far: 3000, up: [0, 0, 1] }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: 'high-performance',
              localClippingEnabled: true,
            }}
            onCreated={({ gl }) => {
              gl.localClippingEnabled = true
              gl.toneMapping = T.NoToneMapping
            }}
          >
            <CameraRig v={v} onFrame={onFrame} />
            <Parts parts={parts} b={b} />
            <Section v={v} b={b} />
          </Canvas>
        )}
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
