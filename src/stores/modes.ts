import { change, get, otherWindow } from './study'
import type { Layout, Mode } from './study'
import type { Drill } from '../lib/drills'
import { cases } from '../lib/learning'
import { structuresFor, defaultAlpha } from '../lib/catalog'
import type { Dataset, Structure } from '../lib/catalog'
import { openAtlas, upgrade } from '../lib/volume'
import { voxelToWorld } from '../lib/space'
import type { V } from '../lib/space'
import { restoreMarks } from './annotations'
let request: AbortController | undefined
export function setLayout(layout: Layout) {
  if (get().layout !== layout) {
    const s = get()
    if (s.mode === 'quiz' && s.drill !== 'name' && layout !== 'pair') return
    if (layout === 'compare' && !s.volume?.hu && !s.volume?.partner) return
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
export function switchMode(mode: Mode, drill: Drill = 'name') {
  const s = get()
  if (s.mode === 'pathology' || mode === 'pathology') return
  if (s.isLocal || !s.volume || (mode === 'cases' && !cases.some((c) => c.dataset === s.dataset.id))) return
  if (mode === s.mode) {
    change({ right: true })
    return
  }
  request?.abort()
  if (s.mode === 'cases') {
    change({
      volume: s.referenceVolume ?? s.volume,
      referenceVolume: undefined,
      caseId: '',
      items: structuresFor(s.dataset.id),
      alpha: defaultAlpha(s.dataset),
      marks: restoreMarks(s.referenceVolume),
      layout: 'pair',
      order: [],
      max: '',
      mode: 'explore',
      caseReady: false,
      ready: !s.caseReady,
    })
    get().reset()
  }
  const mobile = matchMedia('(max-width: 960px)').matches
  change({
    mode,
    drill,
    exam: undefined,
    quizPin: undefined,
    quizTarget: undefined,
    answered: false,
    labels: true,
    leaders: false,
    landmarks: false,
    infoTab: 'item',
    exclude: [],
    right: mode !== 'explore' || !mobile,
    left: mode === 'explore' && !matchMedia('(max-width: 1150px)').matches,
    hovered: 0,
    tool: 'select',
    showCross: true,
    showMarker: true,
    ...(s.layout === 'projection' && mode !== 'explore' ? { layout: 'pair', order: [] } : {}),
    max: '',
  })
  if (mode === 'cases') void startCase(cases.find((c) => c.dataset === s.dataset.id)!.id)
  else if (mode === 'quiz') {
    get().setSeries(false)
    change({
      layout: 'pair',
      order: [],
      max: '',
      lock: false,
      alpha: defaultAlpha(s.dataset),
      hidden: [],
      ...(drill === 'self' ? { selected: 0, showMarker: false, showCross: false, hovered: 0 } : {}),
    })
    if (drill !== 'self') get().reset()
  } else if (mode === 'check') get().reset()
}
export async function startCase(id: string) {
  const c = cases.find((x) => x.id === id)
  const s = get()
  if (!c || !s.volume || s.mode !== 'cases' || c.dataset !== s.dataset.id) return
  request?.abort()
  request = new AbortController()
  const signal = request.signal
  const valid = () => !signal.aborted && get().mode === 'cases' && get().caseId === id
  const referenceVolume = s.referenceVolume ?? s.volume
  const d: Dataset = {
    id,
    manifest: c.manifest,
    name: c.name,
    referenceId: c.referenceId,
    modality: 'CT',
    defaultPreset: c.preset ?? 'mediastinum',
    initialLabel: 0,
    initialPoint: c.initialPoint as V,
  }
  change({
    caseId: id,
    caseProgress: 0,
    caseReady: false,
    answered: false,
    referenceVolume,
    max: '',
    order: [],
    layout: 'pair',
    tool: 'select',
    caseAttempt: 'none',
  })
  const items: Structure[] = [
    {
      id: 1,
      group: c.context ? c.group : 'resp',
      ...(c.context ?? { vi: 'Phổi', en: 'Lungs' }),
      color: '#ce9a95',
    },
    { id: c.lesion, group: c.group, vi: c.label.vi, en: c.label.en, color: '#48c9b1' },
  ].map((r) => ({
    ...r,
    dataset: id,
    latin: '',
    description: c.task,
    clinical: c.explanation,
    referenceId: c.referenceId,
  }))
  try {
    const v = await openAtlas(d, signal, (p) => {
      if (valid()) change({ caseProgress: Math.floor(p * 0.45) })
    })
    if (!valid()) return
    const full = await upgrade(v, signal, (p) => {
      if (valid()) change({ caseProgress: 45 + Math.floor(p * 0.55) })
    })
    if (!valid()) return
    change({
      caseProgress: 100,
      caseReady: true,
      items,
      volume: full,
      axis: 'axial',
      tilt: [0, 0],
      quarter: 0,
      invert: false,
      flip: false,
      selected: 0,
      hidden: [c.lesion],
      hovered: 0,
      point: voxelToWorld(d.initialPoint, v),
      marks: restoreMarks(full),
      alpha: defaultAlpha(s.dataset),
      layout: 'pair',
      order: [],
      max: '',
      clip: 'context',
      showMarker: true,
      showCross: true,
      planeVisible: true,
      pan: [0, 0],
      zoom: 1,
      ready: false,
      resetTick: s.resetTick + 1,
    })
    get().setPreset(d.defaultPreset)
  } catch {
    if (valid()) change({ caseProgress: -1 })
  }
}
