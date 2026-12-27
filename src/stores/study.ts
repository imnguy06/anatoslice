import { create } from 'zustand'
import type { Dataset, Lang, Structure, Text, SliceLayer } from '../lib/catalog'
import { primary, structuresFor, defaultAlpha, preset } from '../lib/catalog'
import { labelAt, nearestLabelPoint } from '../lib/volume'
import type { Volume } from '../lib/volume'
import type { Mark } from '../lib/marks'
import type { Drill, Exam } from '../lib/drills'
import { cases, loadStored, type Review } from '../lib/learning'
import { plane, limit, voxelToWorld, slicePoint, clamp } from '../lib/space'
import type { Angles, Axis, V } from '../lib/space'

export type Tool = 'select' | 'pan' | 'zoom' | 'window' | 'measure' | 'hu' | 'arrow' | 'note'
export type Mode = 'explore' | 'quiz' | 'cases' | 'check' | 'pathology'
export type Layout = 'pair' | 'mpr' | 'compare' | 'projection'
export type Modal = 'none' | 'sources' | 'credits' | 'files' | 'settings' | 'guide' | 'note' | 'marks' | 'pa'
export type Clip = 'solid' | 'context' | 'cut'
type View = {
  axis: Axis
  point: V
  tilt: Angles
  selected: number
  hovered: number
  focusTick: number
  resetTick: number
}
type Display = {
  tool: Tool
  layout: Layout
  alternate: boolean
  projectionAngle: number
  projectionContrast: number
  projectionOutline: boolean
  mode: Mode
  modal: Modal
  lang: Lang
  hidden: number[]
  alpha: Record<string, number>
  clip: Clip
  cutSide: 1 | -1
  planeVisible: boolean
  labels: boolean
  leaders: boolean
  sliceOnly: boolean
  layer: SliceLayer
  projectLabels: boolean
  opacity: number
  exclude: string[]
  landmarks: boolean
  infoTab: 'item' | 'slice' | 'measure'
  lock: boolean
  showMarker: boolean
  showCross: boolean
  low: boolean
  debug: boolean
  left: boolean
  right: boolean
  max: string
  order: string[]
  second: { ww: number; wl: number; presetId: string }
  ww: number
  wl: number
  presetId: string
  invert: boolean
  quarter: number
  flip: boolean
  zoom: number
  pan: [number, number]
}
export type Study = View &
  Display & {
    marks: Mark[]
    pending?: Mark
    marksSaved: boolean
    referenceVolume?: Volume
    caseId: string
    caseProgress: number
    caseReady: boolean
    caseAttempt: 'none' | 'hit' | 'miss'
    readMode: boolean
    readPin?: V
    readChoices: number[]
    readChoice: number
    readProgress: Review
    readSaved: boolean
    pathSplit: boolean
    pathFilters: { q: string; modality: string; level: string }
    controlStatus: 'idle' | 'loading' | 'loaded' | 'error'
    refWindow?: { ww: number; wl: number; presetId: string }
    localDefaults?: { ww: number; wl: number; axis: Axis; invert: boolean }
    dataset: Dataset
    volume?: Volume
    items: Structure[]
    isLocal: boolean
    ready: boolean
    frameTime: number
    firstMs: number
    fullMs: number
    sourceId: string
    answered: boolean
    drill: Drill
    quizPin?: V
    quizTarget?: number
    exam?: Exam
    examSaved: boolean
    offline: 'preparing' | 'atlas' | 'saving' | 'failed' | 'all' | 'unavailable'
    offlineBytes: number
    offlineDone: number
    update: (delta: Partial<Study>) => void
    setAxis: (axis: Axis) => void
    setSlice: (index: number, axis?: Axis) => void
    move: (p: V, select?: boolean, id?: number) => void
    focus: (id: number) => void
    reset: () => void
    setPreset: (id: string) => void
    setSeries: (alternate: boolean) => void
    chooseDataset: (d: Dataset) => void
  }
export const get = () => useStudy.getState()
export const initial = (d: Dataset, v?: Volume) => {
  // CT presets are not MRI windows. The latter come from their own signal distributions.
  const p =
    d.modality === 'MRI' || d.defaultPreset === 'auto'
      ? { width: 1, level: 0, id: d.defaultPreset }
      : preset(d.defaultPreset)
  return {
    alternate: false,
    projectionAngle: 0,
    projectionContrast: 1,
    projectionOutline: true,
    axis: d.initialAxis ?? ('axial' as Axis),
    point: v ? voxelToWorld(d.initialPoint, v) : ([0, 0, 0] as V),
    tilt: [0, 0] as Angles,
    selected: d.initialLabel,
    leaders: false,
    layer: 'outline' as SliceLayer,
    projectLabels: false,
    opacity: 0.84,
    exclude: [] as string[],
    sliceOnly: false,
    landmarks: false,
    infoTab: 'item' as const,
    lock: false,
    hovered: 0,
    tool: 'select' as Tool,
    hidden: [] as number[],
    alpha: defaultAlpha(d),
    clip: 'context' as Clip,
    cutSide: -1 as const,
    planeVisible: true,
    showMarker: true,
    showCross: true,
    ww: v?.window?.ww ?? p.width,
    wl: v?.window?.wl ?? p.level,
    presetId: v?.window?.presetId ?? p.id,
    invert: false,
    quarter: 0,
    flip: false,
    zoom: 1,
    pan: [0, 0] as [number, number],
    second:
      v?.partner?.window ??
      (v?.hu === false || d.modality === 'MRI' ? { ww: 1, wl: 0, presetId: 'auto' } : otherWindow(p.id)),
  }
}
export function otherWindow(id: string) {
  const p = preset(id === 'mediastinum' ? 'lung' : 'mediastinum')
  return { ww: p.width, wl: p.level, presetId: p.id }
}
const vi: Text = (v) => v
const en: Text = (_, e) => e
export const useText = () => useStudy((s) => (s.lang === 'vi' ? vi : en))
export const useStudy = create<Study>((set, get) => ({
  dataset: primary,
  items: structuresFor(primary.id),
  ready: false,
  isLocal: false,
  ...initial(primary),
  focusTick: 0,
  resetTick: 0,
  layout: 'pair',
  mode: 'explore',
  modal: 'none',
  lang: 'vi',
  labels: true,
  low: false,
  debug: false,
  left: true,
  right: true,
  max: '',
  order: [],
  marks: [],
  marksSaved: true,
  frameTime: 0,
  firstMs: 0,
  fullMs: 0,
  sourceId: '',
  answered: false,
  drill: 'name',
  examSaved: true,
  offline: 'preparing',
  offlineBytes: 0,
  offlineDone: 0,
  caseId: '',
  caseProgress: 0,
  caseReady: false,
  caseAttempt: 'none',
  readMode: false,
  readChoices: [],
  readChoice: -1,
  readProgress: loadStored<Review>('pathology.review', {}) ?? {},
  readSaved: true,
  pathSplit: false,
  pathFilters: { q: '', modality: '', level: '' },
  controlStatus: 'idle',
  update: (delta) => set(delta),
  setAxis: (axis) => set({ axis, tilt: [0, 0], flip: false, quarter: 0, pan: [0, 0], zoom: 1 }),
  setSlice: (index, axis) => {
    const s = get(),
      v = s.volume
    if (!v || v.meta?.illustration) return
    const b = plane(v, s.point, axis ?? s.axis, axis && axis !== s.axis ? [0, 0] : s.tilt)
    set({ point: slicePoint(s.point, b, index), hovered: 0, frameTime: performance.now() })
  },
  move: (p, select = false, id) => {
    const s = get(),
      v = s.volume
    if (!v) return
    const point = limit(select && id ? nearestLabelPoint(p, v, id) : p, v)
    const found = id ?? labelAt(v, point)
    const item = s.items.find((x) => x.id === found)
    const canPick = select && !['quiz', 'cases', 'pathology'].includes(s.mode) && !s.isLocal
    const selected = canPick
      ? item &&
        !s.hidden.includes(found) &&
        s.alpha[item.group] !== 0 &&
        !s.exclude.includes(item.category ?? '')
        ? found
        : 0
      : s.selected
    set({
      point,
      selected,
      showMarker: !v.meta?.illustration,
      frameTime: performance.now(),
      ...(canPick
        ? {
            lock: !!selected,
            infoTab: 'item' as const,
            ...(selected && s.labels && typeof window !== 'undefined' && innerWidth > 960
              ? { right: true }
              : {}),
          }
        : {}),
    })
  },
  focus: (id) => {
    const s = get(),
      v = s.volume
    const item = v?.meta?.objects.find((m) => m.id === id)
    if (!item || !v) return
    const chosen = s.items.find((it) => it.id === id)
    const group = chosen?.group
    set({
      point: voxelToWorld(item.point, v),
      selected: id,
      hidden: s.hidden.filter((x) => x !== id),
      exclude: s.exclude.filter((x) => x !== chosen?.category),
      lock: true,
      infoTab: 'item',
      ...(s.mode === 'explore' && typeof window !== 'undefined' && innerWidth > 960 ? { right: true } : {}),
      hovered: 0,
      alpha: group && s.alpha[group] === 0 ? { ...s.alpha, [group]: 1 } : s.alpha,
      showMarker: true,
      focusTick: s.focusTick + 1,
      pan: [0, 0],
      zoom: 1,
      frameTime: performance.now(),
    })
  },
  reset: () => {
    const s = get()
    const state = initial(s.dataset, s.volume)
    if (isLocating(s)) {
      set({
        ...state,
        axis: s.axis,
        point: s.point,
        tilt: s.tilt,
        quizPin: undefined,
        selected: 0,
        showCross: false,
        showMarker: false,
        lock: false,
        order: [],
        max: '',
        resetTick: s.resetTick + 1,
      })
      return
    }
    if (s.mode === 'pathology') {
      const still = !!s.volume?.meta?.illustration
      set({
        ...state,
        alpha: s.alpha,
        selected: s.selected,
        hidden: s.hidden,
        showCross: !still && !isBlind(s),
        showMarker: !still,
        planeVisible: !still,
        clip: still ? 'solid' : 'context',
        refWindow: undefined,
        max: '',
        order: [],
        resetTick: s.resetTick + 1,
      })
      return
    }
    if (s.mode === 'cases' && s.caseReady && s.volume) {
      const c = cases.find((x) => x.id === s.caseId)!
      set({
        ...state,
        point: voxelToWorld(c.initialPoint as V, s.volume),
        selected: 0,
        hidden: [c.lesion],
        answered: false,
        caseAttempt: 'none',
        max: '',
        resetTick: s.resetTick + 1,
      })
      get().setPreset(c.preset ?? 'mediastinum')
      return
    }
    set({
      ...state,
      ...(s.isLocal ? s.localDefaults : {}),
      max: '',
      resetTick: s.resetTick + 1,
      selected: s.mode === 'quiz' ? s.selected : state.selected,
    })
    if (s.mode === 'quiz') get().focus(s.selected)
  },
  setPreset: (id) => {
    const s = get()
    if (!s.volume?.partner && s.volume?.window?.presetId === id) {
      set(s.volume.window)
      return
    }
    if (s.volume?.partner && s.volume.meta?.sequences?.[id]) {
      const alternate = s.volume.partner.window?.presetId === id
      s.setSeries(alternate)
      const win = activeVolume(get())?.window
      if (win) set(win)
      return
    }
    if (activeVolume(get())?.hu === false || id === 'T1' || id === 'T2') return
    const p = preset(id)
    set({ ww: p.width, wl: p.level, presetId: p.id })
  },
  setSeries: (alternate) => {
    const s = get()
    if (!s.volume?.partner || s.alternate === alternate || (s.mode === 'quiz' && alternate)) return
    set({ alternate, ...s.second, second: { ww: s.ww, wl: s.wl, presetId: s.presetId } })
  },
  chooseDataset: (d) =>
    set({
      dataset: d,
      volume: undefined,
      items: structuresFor(d.id),
      ready: false,
      marks: [],
      pending: undefined,
      marksSaved: true,
      left: typeof window === 'undefined' || innerWidth > 1150,
      right: typeof window === 'undefined' || innerWidth > 960,
      ...initial(d),
      mode: 'explore',
      isLocal: false,
      layout: 'pair',
      order: [],
      max: '',
      referenceVolume: undefined,
      caseId: '',
      caseReady: false,
      readMode: false,
      readPin: undefined,
      quizPin: undefined,
      quizTarget: undefined,
      drill: 'name',
      exam: undefined,
      pathSplit: false,
      refWindow: undefined,
      controlStatus: 'idle',
      labels: true,
      answered: false,
      resetTick: get().resetTick + 1,
    }),
}))
export const change = (delta: Partial<Study>) => get().update(delta)
export const activeVolume = (s: Study, second = false) =>
  s.volume?.partner && s.alternate !== second ? s.volume.partner : s.volume
export const isBlind = (s: Study) => s.mode === 'pathology' && s.readMode && !s.answered
export const isLocating = (s: Study) => s.mode === 'quiz' && s.drill !== 'name' && !s.answered
export const shownames = (s: Study) =>
  s.labels && !isBlind(s) && (!['quiz', 'cases'].includes(s.mode) || s.answered)
export const activeItem = (s: Study) => s.items.find((x) => x.id === s.selected)
export const step = (count: number, axis?: Axis) => {
  const s = get()
  if (!s.volume) return
  const b = plane(s.volume, s.point, axis ?? s.axis, axis && axis !== s.axis ? [0, 0] : s.tilt)
  s.setSlice(clamp(b.index + count, 0, b.count - 1), axis)
}
export function coalesce<T extends unknown[]>(work: (...args: T) => void, leading = true) {
  let frame = 0,
    time = -Infinity,
    last: T
  const commit = () => {
    frame = 0
    time = performance.now()
    work(...last)
  }
  const next = (...args: T) => {
    last = args
    if (frame) return
    if (leading && performance.now() - time >= 14) commit()
    else frame = requestAnimationFrame(commit)
  }
  next.cancel = () => {
    cancelAnimationFrame(frame)
    frame = 0
  }
  return next
}
