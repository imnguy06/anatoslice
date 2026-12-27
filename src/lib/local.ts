import type { Volume, Windowing } from './volume'
import type { LocalImage } from './spatial'
import type { ImportRequest, ImportMessage, LocalStudy } from './importStudy'
import { midpoint, worldToVoxel, axes } from './space'
import type { Dataset } from './catalog'
import { preset } from './catalog'
import { change, get, otherWindow } from '../stores/study'

export function readLocal(request: ImportRequest, signal: AbortSignal, progress: (n: number) => void) {
  return new Promise<LocalStudy>((resolve, reject) => {
    signal.throwIfAborted()
    const worker = new Worker(new URL('./local.worker.ts', import.meta.url), { type: 'module' })
    const stop = () => {
      worker.terminate()
      signal.removeEventListener('abort', abort)
    }
    const abort = () => {
      stop()
      reject(Error('cancelled'))
    }
    signal.addEventListener('abort', abort, { once: true })
    worker.onmessage = ({ data }: { data: ImportMessage }) => {
      if ('progress' in data) {
        progress(data.progress)
        return
      }
      stop()
      if ('error' in data) reject(Error(data.error))
      else resolve(data.output)
    }
    worker.onerror = (e) => {
      e.preventDefault()
      stop()
      reject(Error('format'))
    }
    try {
      worker.postMessage(request)
    } catch {
      stop()
      reject(Error('format'))
    }
  })
}

function localWindow({ values, hu }: LocalImage): Windowing {
  if (!values.some(Number.isFinite)) throw Error('pixels')
  if (hu) {
    const p = preset('soft')
    return { ww: p.width, wl: p.level, presetId: p.id }
  }
  const sample: number[] = []
  for (let i = 0; i < values.length; i += Math.ceil(values.length / 45000)) {
    if (Number.isFinite(values[i])) sample.push(values[i])
  }
  sample.sort((a, b) => a - b)
  const lo = sample[Math.floor(0.005 * sample.length)],
    hi = sample[Math.floor(0.995 * sample.length)]
  if (lo == null || hi == null) throw Error('pixels')
  return { ww: Math.max(0.001, hi - lo), wl: (hi + lo) / 2, presetId: 'auto' }
}
function volume(im: LocalImage): Volume {
  const { dims, spacing, values, modality, hu, mono1, resampled } = im
  return {
    dims,
    spacing,
    image: { dims, spacing, values },
    quality: 'full',
    labels: new Uint8Array(0),
    key: 'local',
    modality,
    hu,
    mono1,
    format: im.format,
    resampled,
    window: localWindow(im),
  }
}
export function loadLocal(data: LocalStudy) {
  const v = volume(data.image)
  if (data.other) v.partner = volume(data.other)
  const start = midpoint(v),
    at = worldToVoxel(start, v)
  const axis = axes.find((_, i) => v.dims[2 - i] === 1) ?? 'axial'
  const { ww, wl, presetId } = v.window!
  const ds: Dataset = {
    id: 'local',
    name: { vi: 'Tệp tại máy', en: 'Local data' },
    initialPoint: at,
    initialLabel: 0,
    manifest: '',
    modality: v.modality,
    defaultPreset: presetId,
    referenceId: [],
  }
  change({
    isLocal: true,
    caseId: '',
    readMode: false,
    pathSplit: false,
    readPin: undefined,
    refWindow: undefined,
    dataset: ds,
    items: [],
    volume: v,
    referenceVolume: undefined,
    caseReady: false,
    modal: 'none',
    point: start,
    axis,
    left: false,
    right: false,
    hidden: [],
    alpha: {},
    hovered: 0,
    selected: 0,
    showMarker: true,
    showCross: true,
    marks: [],
    pending: undefined,
    marksSaved: true,
    tilt: [0, 0],
    quarter: 0,
    flip: false,
    zoom: 1,
    pan: [0, 0],
    tool: 'select',
    mode: 'explore',
    order: [],
    max: '',
    ready: true,
    ww,
    wl,
    presetId,
    invert: false,
    layout: v.partner ? 'compare' : 'pair',
    alternate: false,
    second: v.partner?.window ?? otherWindow(presetId),
    projectionAngle: 0,
    projectionContrast: 1,
    projectionOutline: true,
    localDefaults: { ww, wl, axis, invert: false },
    resetTick: get().resetTick + 1,
  })
}
