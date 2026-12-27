import { useLayoutEffect, useRef } from 'react'
import { OrthographicCamera, Vector3 } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { useShallow } from 'zustand/react/shallow'
import { change, coalesce, get, useStudy, useText } from '../stores/study'
import { bounds, midpoint, clamp } from '../lib/space'
import type { Plane } from '../lib/space'
import { vec } from '../lib/mesh'
import type { Part } from '../lib/mesh'
import type { Volume } from '../lib/volume'
import { compose, makeDepth, raster, depthPick } from '../lib/depth'
import type { Buffer3 } from '../lib/depth'

type Props = {
  v: Volume
  b: Plane
  parts: Part[]
  onFrame: (p: { cam: OrthographicCamera; w: number; h: number }) => void
}
type Controls = { reset: () => void; focus: () => void; paint: (b: Plane) => void }
export default function CpuModel({ v, b, parts, onFrame }: Props) {
  const t = useText(),
    el = useRef<HTMLCanvasElement>(null),
    controls = useRef<Controls | null>(null)
  const reset = useStudy((s) => s.resetTick),
    focus = useStudy((s) => s.focusTick)
  const material = useStudy(
    useShallow((s) => [
      s.items,
      s.clip,
      s.cutSide,
      s.alpha,
      s.hidden,
      s.hovered,
      s.selected,
      s.planeVisible,
      s.lock,
      s.labels,
    ]),
  )
  const lastFocus = useRef(focus)
  // When the full CT replaces the preview, the model/grid stay unchanged.
  const model = v.model
  useLayoutEffect(() => {
    const canvas = el.current!,
      ctx = canvas.getContext('2d', { alpha: false })!
    const cam = new OrthographicCamera(-1, 1, 1, -1, 0.5, 3000)
    cam.up.set(0, 0, 1)
    const orbit = new OrbitControls(cam, canvas)
    orbit.enableDamping = false
    orbit.zoomSpeed = 0.88
    orbit.rotateSpeed = 0.78
    const dims = bounds(v),
      mid = vec(midpoint(v))
    let w = 0,
      h = 0,
      fit = 1,
      buffer: Buffer3 | undefined,
      image: ImageData,
      preview: ImageData,
      section = b
    let flying = 0,
      idle = 0
    const paint = (next: Plane, refine = false) => {
      const changed = section.index !== next.index || section.n.some((n, i) => next.n[i] !== n)
      section = next
      if (!buffer || !w || !h) return
      clearTimeout(idle)
      const quick = !refine && changed && image.width * image.height > 100000
      const target = quick ? preview : image
      if (canvas.width !== target.width || canvas.height !== target.height) {
        canvas.width = target.width
        canvas.height = target.height
      }
      compose(buffer, target, v, section, get(), quick ? 2 : 1)
      ctx.putImageData(target, 0, 0)
      if (quick) idle = window.setTimeout(() => paint(section, true), 125)
      canvas.dataset.composed = String(section.index)
    }
    const draw = () => {
      if (!buffer || !w || !h) return
      cam.updateMatrixWorld()
      raster(buffer, cam, parts)
      onFrame({ cam: cam.clone(), w, h })
      paint(section)
    }
    const update = coalesce(draw, false)
    const reset = () => {
      cancelAnimationFrame(flying)
      cam.position.copy(mid).add(new Vector3(194, 820, 305))
      orbit.target.copy(mid)
      cam.zoom = fit
      cam.lookAt(mid)
      cam.updateProjectionMatrix()
      orbit.update()
      update.cancel()
      draw()
    }
    const reflow = () => {
      if (w === canvas.clientWidth && h === canvas.clientHeight) return
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!w || !h) return
      const ratio = Math.min(1.5, Math.sqrt(295000 / (w * h)))
      canvas.width = Math.max(2, Math.round((w * ratio) / 2) * 2)
      canvas.height = Math.max(2, Math.round((h * ratio) / 2) * 2)
      image = ctx.createImageData(canvas.width, canvas.height)
      preview = ctx.createImageData(canvas.width / 2, canvas.height / 2)
      buffer = makeDepth(canvas.width, canvas.height)
      fit = Math.min(w / (dims[0] * 1.215), h / (dims[2] * 1.28))
      cam.left = -w / 2
      cam.right = w / 2
      cam.top = h / 2
      cam.bottom = -h / 2
      orbit.minZoom = fit * 0.4
      orbit.maxZoom = fit * 6
      reset()
    }
    const focus = () => {
      cancelAnimationFrame(flying)
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      const start = performance.now(),
        from = orbit.target.clone(),
        to = vec(get().point),
        zoom = cam.zoom
      const animate = () => {
        const t = reduced ? 1 : clamp((performance.now() - start) / 190, 0, 1),
          e = 1 - (1 - t) ** 3
        const next = from.clone().lerp(to, e)
        cam.position.add(next.clone().sub(orbit.target))
        orbit.target.copy(next)
        cam.zoom = zoom + e * (fit * 1.35 - zoom)
        cam.updateProjectionMatrix()
        orbit.update()
        update.cancel()
        draw()
        if (t < 1) flying = requestAnimationFrame(animate)
      }
      flying = requestAnimationFrame(animate)
    }
    const hit = (e: PointerEvent) => {
      if (!buffer) return
      const r = canvas.getBoundingClientRect()
      return depthPick(buffer, (e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height)
    }
    const slide = coalesce((n: number) => get().setSlice(n))
    let contact:
      | {
          x: number
          y: number
          i: number
          pid: number
          drag: boolean
          hit: ReturnType<typeof depthPick>
          moved: boolean
        }
      | undefined
    const down = (e: PointerEvent) => {
      cancelAnimationFrame(flying)
      if (!e.isPrimary) {
        if (contact) contact.moved = true
        return
      }
      if (e.button !== 0) return
      const pick = hit(e)
      if (!pick) return
      const drag = pick.inPlane && (pick.frontCap || !pick.id || e.altKey)
      contact = {
        pid: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        i: section.index,
        drag,
        hit: pick,
        moved: false,
      }
      if (!drag) return
      e.stopImmediatePropagation()
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (contact && contact.pid === e.pointerId) {
        const dx = e.clientX - contact.x,
          dy = e.clientY - contact.y
        contact.moved ||= Math.hypot(dx, dy) > 3
        if (!contact.drag || !contact.moved) return
        const local = vec(section.n).applyQuaternion(cam.quaternion.clone().invert())
        const a = local.x * cam.zoom * section.step,
          c = -local.y * cam.zoom * section.step
        const k = a * a + c * c
        slide(Math.round(contact.i + (k < 0.08 ? -dy : (a * dx + c * dy) / k)))
        return
      }
      if (e.buttons || e.pointerType === 'touch') return
      const p = hit(e)
      if (!p) return
      if (p.id !== get().hovered) change({ hovered: p.id })
      canvas.style.cursor = p.frontCap || (!p.id && p.inPlane) ? 'ns-resize' : p.id ? 'pointer' : 'grab'
    }
    const up = (e: PointerEvent) => {
      if (contact?.pid !== e.pointerId) return
      const { hit: p, moved } = contact
      contact = undefined
      if (e.type === 'pointerup' && !moved && (p.id || p.frontCap)) {
        get().move(p.p, true, p.id)
      }
    }
    const observer = new ResizeObserver(reflow)
    observer.observe(canvas)
    orbit.addEventListener('change', update)
    canvas.addEventListener('pointerdown', down, true)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    canvas.addEventListener('lostpointercapture', up)
    controls.current = { reset, focus, paint }
    reflow()
    return () => {
      observer.disconnect()
      canvas.removeEventListener('pointerdown', down, true)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('lostpointercapture', up)
      orbit.removeEventListener('change', update)
      orbit.dispose()
      controls.current = null
      update.cancel()
      slide.cancel()
      cancelAnimationFrame(flying)
      clearTimeout(idle)
    }
  }, [model, parts, onFrame])
  useLayoutEffect(() => {
    if (reset) controls.current?.reset()
  }, [reset])
  useLayoutEffect(() => {
    if (lastFocus.current !== focus) controls.current?.focus()
    lastFocus.current = focus
  }, [focus])
  useLayoutEffect(() => {
    controls.current?.paint(b)
  }, [b, material])
  return (
    <canvas
      className="cpu-model"
      ref={el}
      aria-label={t('Mô hình 3D có mặt cắt', '3D model with clipping plane')}
    />
  )
}
