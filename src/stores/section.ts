import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useStudy, change, get, shownames, activeVolume } from './study'
import { section, maskStyle, visibleMask, type Anchor } from '../lib/section'
import { plane, voxelToWorld } from '../lib/space'
import type { StandardPlane, Landmark } from '../lib/catalog'
import { labelAt } from '../lib/volume'

/** Restrict overlays to the active atlas. In particular, never leak atlas
 * anatomy or correct answers into a case, a personal scan, or a blind quiz. */
export function useMaskStyle() {
  const [items, hidden, alpha, exclude, layer, opacity, lock, enabled] = useStudy(
    useShallow(
      (s) =>
        [
          s.items,
          s.hidden,
          s.alpha,
          s.exclude,
          s.layer,
          s.opacity,
          s.lock,
          shownames(s) && !s.isLocal && (s.mode === 'explore' || s.mode === 'check'),
        ] as const,
    ),
  )
  return useMemo(
    () => (enabled ? maskStyle(items, hidden, alpha, exclude, layer, opacity, lock) : undefined),
    [items, hidden, alpha, exclude, layer, opacity, lock, enabled],
  )
}

export function useSection() {
  const unavailable = useStudy(
    (s) =>
      !s.projectLabels &&
      s.layout !== 'compare' &&
      s.dataset.transferred?.includes(activeVolume(s)?.window?.presetId ?? ''),
  )
  const [v, p, axis, tilt, q, flip, projection] = useStudy(
    useShallow(
      (s) => [s.volume, s.point, s.axis, s.tilt, s.quarter, s.flip, s.layout === 'projection'] as const,
    ),
  )
  const style = useMaskStyle()
  const m = useMemo(
    () =>
      !unavailable && !projection && style && v?.labels.length
        ? section(v, plane(v, p, axis, tilt, q, flip))
        : undefined,
    [v, p, axis, tilt, q, flip, style, projection, unavailable],
  )
  const anchors = useMemo(() => m?.anchors.filter((a) => style && visibleMask(style, a.id)) ?? [], [m, style])
  return { m, anchors, style }
}

export function focusAnchor(a: Anchor) {
  const s = get()
  s.move(a.point, true, a.id)
  change({ hovered: 0, showMarker: true, showCross: true, focusTick: s.focusTick + 1, pan: [0, 0], zoom: 1 })
}

export function navigateTo(target: StandardPlane | Landmark) {
  const s = get()
  const v = s.volume
  if (!v || s.isLocal || s.mode !== 'explore') return false
  const point = voxelToWorld(target.point, v)
  if (labelAt(v, point) !== target.anchor) return false
  const cut = 'axis' in target
  const related = [target.anchor, ...(!cut ? (target.between?.map(([id]) => id) ?? []) : [])]
  const on = s.items.filter((i) => related.includes(i.id))
  const alpha = { ...s.alpha }
  for (const item of on) if (alpha[item.group] === 0) alpha[item.group] = 1
  s.setPreset(cut ? target.preset : s.dataset.defaultPreset)
  const mobile = typeof window !== 'undefined' && innerWidth <= 960
  change({
    axis: cut ? target.axis : 'axial',
    tilt: cut ? target.tilt : [0, 0],
    point,
    planeVisible: true,
    showMarker: true,
    showCross: true,
    tool: 'select',
    selected: target.anchor,
    lock: false,
    hovered: 0,
    alpha,
    hidden: s.hidden.filter((id) => !related.includes(id)),
    exclude: s.exclude.filter((group) => !on.some((i) => i.category === group)),
    labels: true,
    quarter: 0,
    flip: false,
    pan: [0, 0],
    zoom: 1,
    invert: false,
    landmarks: !cut,
    infoTab: cut && target.anchor ? 'item' : 'slice',
    right: !mobile,
    left: !mobile && s.left,
    max: '',
    focusTick: s.focusTick + 1,
    frameTime: performance.now(),
  })
  return true
}
