import { change, get, initial, isBlind } from './study'
import { datasets, primary, type Dataset, type Structure } from '../lib/catalog'
import { disease, nextCase, matchesTarget, type Disease } from '../lib/pathology'
import { saveStored, schedule, shuffle } from '../lib/learning'
import { midpoint, voxelToWorld, type V } from '../lib/space'
import { openAtlas, upgrade, type Volume } from '../lib/volume'
import { restoreMarks } from './annotations'

let request: AbortController | undefined, comparison: AbortController | undefined
let previousAtlas = primary
let lastStudy = 'pleural'
export function backToAtlas() {
  request?.abort()
  comparison?.abort()
  get().chooseDataset(previousAtlas)
}
export function enterPathology() {
  if (get().mode !== 'pathology') void openDisease(lastStudy)
}
function structures(c: Disease): Structure[] {
  const common = { dataset: c.id, description: c.signs, clinical: c.pitfalls, referenceId: c.referenceId }
  return [
    {
      ...common,
      id: 1,
      group: 'context',
      ...c.context,
      latin: '',
      color: c.modality === 'X-ray' ? '#e3d6bc' : c.modality === 'MRI' ? '#c1a6a2' : '#c9958e',
    },
    { ...common, id: c.lesion, group: 'lesion', ...c.name, color: '#32ceae' },
  ]
}
export async function openDisease(id: string, reading = false) {
  const before = get(),
    c = disease(id)
  if (!c) return
  request?.abort()
  comparison?.abort()
  request = new AbortController()
  const { signal } = request
  const valid = () => !signal.aborted && get().mode === 'pathology' && get().caseId === id
  if (before.mode !== 'pathology') previousAtlas = before.isLocal ? primary : before.dataset
  lastStudy = id
  const still = c.dataType === 'still'
  const d: Dataset = {
    id,
    modality: c.modality,
    manifest: c.manifest,
    name: c.name,
    defaultPreset: c.defaultPreset,
    initialLabel: reading ? 0 : c.lesion,
    initialPoint: (still ? [0, 0, 0] : reading ? c.readPoint : c.initialPoint) as V,
    referenceId: c.referenceId,
  }
  const cached =
    before.mode === 'pathology' && before.volume?.key === id && before.volume.quality === 'full'
      ? before.volume
      : undefined
  const left = innerWidth > 1150 && !reading,
    right = innerWidth > 960
  const start = performance.now()
  change({
    ...initial(d),
    mode: 'pathology',
    caseId: id,
    dataset: d,
    isLocal: false,
    items: structures(c),
    ready: false,
    caseReady: false,
    caseProgress: 0,
    caseAttempt: 'none',
    firstMs: 0,
    fullMs: 0,
    volume: undefined,
    referenceVolume: undefined,
    refWindow: undefined,
    controlStatus: 'idle',
    layout: 'pair',
    order: [],
    max: '',
    left,
    right,
    modal: 'none',
    sourceId: '',
    readMode: reading,
    readChoice: -1,
    readChoices: reading ? shuffle([0, 1, 2, 3]) : [],
    readPin: undefined,
    answered: !reading,
    labels: !reading,
    pathSplit: false,
    alpha: { context: still ? 1 : c.modality === 'MRI' ? 0.29 : 0.55, lesion: 1 },
    marks: [],
    pending: undefined,
    marksSaved: true,
    hidden: reading ? [1, 2] : [],
    showCross: !still && !reading,
    planeVisible: !still,
    showMarker: !still && !reading,
    clip: still ? 'solid' : 'context',
    resetTick: before.resetTick + 1,
  })
  const show = (v: Volume) => {
    const point = still ? midpoint(v) : voxelToWorld(d.initialPoint, v)
    change({
      volume: v,
      point,
      ...v.window,
      ...(v.partner?.window ? { second: v.partner.window } : {}),
      marks: reading || still ? [] : restoreMarks(v),
      caseReady: true,
      ready: reading,
      caseProgress: v.quality === 'full' ? 100 : 40,
      firstMs: performance.now() - start,
    })
  }
  try {
    const preview =
      cached ??
      (await openAtlas(d, signal, (n) => {
        if (valid()) change({ caseProgress: Math.floor(n * 0.4) })
      }))
    if (!valid()) return
    show(preview)
    const full =
      preview.quality === 'full'
        ? preview
        : await upgrade(preview, signal, (n) => {
            if (valid()) change({ caseProgress: 40 + Math.floor(n * 0.6) })
          })
    if (valid()) change({ volume: full, caseProgress: 100, fullMs: performance.now() - start })
  } catch {
    if (valid()) change({ caseProgress: -1 })
  }
}
export function showTarget() {
  const s = get()
  if (s.mode !== 'pathology' || isBlind(s) || !s.volume) return
  const c = disease(s.caseId)
  change({ hidden: [], selected: c.lesion, zoom: 1, pan: [0, 0], max: '', showCross: !c.image, tilt: [0, 0] })
  if (c.image) change({ resetTick: s.resetTick + 1 })
  else s.focus(c.lesion)
}
export function toggleLesion() {
  const s = get()
  if (s.mode !== 'pathology' || isBlind(s)) return
  const id = disease(s.caseId).lesion,
    show = s.hidden.includes(id)
  change({
    hidden: show ? [] : [id],
    selected: show ? id : 0,
    hovered: 0,
    showMarker: show && !s.volume?.meta?.illustration,
  })
}
export async function toggleComparison() {
  const s = get(),
    c = disease(s.caseId)
  if (!c || s.mode !== 'pathology' || !s.volume) return
  comparison?.abort()
  change({ max: '', order: [], hovered: 0, refWindow: undefined })
  if (s.pathSplit || s.controlStatus === 'loading') {
    change({ pathSplit: false, controlStatus: s.referenceVolume ? 'loaded' : 'idle' })
    return
  }
  if (c.image || s.referenceVolume) {
    change({ pathSplit: true, controlStatus: 'loaded' })
    return
  }
  comparison = new AbortController()
  const { signal } = comparison
  const valid = () => !signal.aborted && get().mode === 'pathology' && get().caseId === c.id
  try {
    change({ controlStatus: 'loading' })
    const target = datasets.find((d) => d.id === c.control)!
    const preview = await openAtlas(target, signal, () => {})
    if (!valid()) return
    // A population T1 control does not require downloading the second full series.
    const control = await upgrade({ ...preview, partner: undefined, model: undefined }, signal, () => {})
    if (valid())
      change({ controlStatus: 'loaded', referenceVolume: control, pathSplit: true, max: '', order: [] })
  } catch {
    if (valid()) change({ controlStatus: 'error' })
  }
}
export function beginReading(wrongOnly = false, dueOnly = false) {
  const s = get()
  const now = Date.now()
  const next = nextCase(s.readProgress, now, dueOnly ? '' : s.caseId, wrongOnly)
  if (dueOnly && (!next || !(s.readProgress[next.id]?.due <= now))) return
  if (next) void openDisease(next.id, true)
}
export function submitReading() {
  const s = get(),
    c = disease(s.caseId),
    v = s.volume
  if (!isBlind(s) || !v || v.quality !== 'full' || !s.readPin || !s.readChoices.includes(s.readChoice)) return
  // A late comparison fetch must not replace the 3D answer view.
  comparison?.abort()
  const hit = matchesTarget(c, v, s.readPin)
  const review = {
    ...s.readProgress,
    [c.id]: schedule(s.readProgress[c.id], hit && s.readChoice === 0, Date.now()),
  }
  change({
    answered: true,
    caseAttempt: hit ? 'hit' : 'miss',
    readProgress: review,
    readSaved: saveStored('pathology.review', review),
    labels: true,
    hidden: [],
    tool: 'select',
    pathSplit: false,
    controlStatus: s.referenceVolume ? 'loaded' : 'idle',
    dataset: { ...s.dataset, initialPoint: (c.initialPoint ?? [0, 0, 0]) as V, initialLabel: c.lesion },
    axis: 'axial',
    quarter: 0,
    flip: false,
    invert: false,
    marks: c.image ? [] : restoreMarks(v),
    right: true,
    left: false,
    ready: false,
  })
  showTarget()
}
