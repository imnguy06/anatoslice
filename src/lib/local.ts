import { nifti } from './volume'
import type { Volume } from './volume'
import { midpoint, worldToVoxel, axes } from './space'
import type { Dataset } from './catalog'
import type { Study } from '../stores/study'
import { change, get } from '../stores/study'
import { preset } from './catalog'
export async function readLocal(files: File[], ct: boolean, progress: (n: number) => void) {
  if (files.length > 2048 || files.reduce((n, f) => n + f.size, 0) > 320e6) throw Error('size')
  if (files.length === 1 && /\.nii(\.gz)?$/i.test(files[0].name)) {
    progress(25)
    const im = await nifti(await files[0].arrayBuffer(), true)
    progress(95)
    return { ...im, hu: ct, modality: ct ? 'CT' : 'NIfTI', mono1: false }
  }
  const { readDicom, assemble } = await import('./dicom')
  const slices = []
  let total = 0
  for (const file of files) {
    const s = readDicom(new Uint8Array(await file.arrayBuffer()))
    total += s.pixels.length
    if (total > 110e6) throw Error('size')
    slices.push(s)
    progress(Math.round((slices.length * 90) / files.length))
  }
  return assemble(slices)
}
export function loadLocal(data: Awaited<ReturnType<typeof readLocal>>) {
  const { dims, spacing, values, modality, hu, mono1 } = data
  const v: Volume = {
    dims,
    spacing,
    image: { dims, spacing, values },
    quality: 'full',
    labels: new Uint8Array(0),
    key: 'local',
    modality,
    hu,
  }
  const start = midpoint(v),
    at = worldToVoxel(start, v)
  const ds: Dataset = {
    id: 'local',
    name: { vi: 'Tệp tại máy', en: 'Local data' },
    initialPoint: at,
    initialLabel: 0,
    manifest: '',
    modality,
    defaultPreset: hu ? 'soft' : 'auto',
    referenceId: [],
  }
  let ww = preset('soft').width,
    wl = preset('soft').level
  if (!hu) {
    const sample: number[] = []
    for (let i = 0; i < values.length; i += Math.ceil(values.length / 45000)) {
      if (Number.isFinite(values[i])) sample.push(values[i])
    }
    sample.sort((a, b) => a - b)
    const lo = sample[Math.floor(0.005 * sample.length)],
      hi = sample[Math.floor(0.995 * sample.length)]
    if (lo == null || hi == null) throw Error('no values')
    ww = Math.max(0.001, hi - lo)
    wl = (hi + lo) / 2
  }
  const axis = axes.find((_, i) => dims[2 - i] === 1) ?? 'axial'
  const base: Partial<Study> = {
    isLocal: true,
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
    presetId: ds.defaultPreset,
    invert: mono1,
    layout: 'pair',
  }
  change({ ...base, localDefaults: { ww, wl, axis, invert: mono1 }, resetTick: get().resetTick + 1 })
}
