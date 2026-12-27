import { ImageVolume, cache, utilities } from '@cornerstonejs/core'
import vtkDataArray from '@kitware/vtk.js/Common/Core/DataArray'
import vtkImageData from '@kitware/vtk.js/Common/DataModel/ImageData'
import type { Grid } from '../space'
import type { Volume } from '../volume'

type Samples = Int16Array | Float32Array | Uint8Array
let serial = 0
const active = new Map<Samples, ReturnType<typeof create>>()
const empty = new Uint8Array(1)
/** Cornerstone and vtk.js point into exactly the arrays read by the quiz.
 * All geometry is already in local patient RAS; no DICOM LPS reinterpretation
 * and no second per-slice copy of the voxels. A local frame ID is not a UID
 * extracted from a patient record. */
function create(g: Grid, data: Samples, frame: string, modality: string) {
  const id = 'anatoslice:' + ++serial
  const dimensions = g.dims,
    spacing = g.spacing
  const manager = utilities.VoxelManager.createScalarVolumeVoxelManager({
    dimensions,
    scalarData: data,
    numberOfComponents: 1,
    id,
  })
  const bits = data.BYTES_PER_ELEMENT * 8
  const volume = new ImageVolume({
    volumeId: id,
    dimensions,
    spacing,
    origin: [0, 0, 0],
    direction: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    imageIds: [],
    voxelManager: manager,
    numberOfComponents: 1,
    dataType:
      data instanceof Uint8Array ? 'Uint8Array' : data instanceof Int16Array ? 'Int16Array' : 'Float32Array',
    metadata: {
      BitsAllocated: bits,
      BitsStored: bits,
      HighBit: bits - 1,
      SamplesPerPixel: 1,
      PhotometricInterpretation: 'MONOCHROME2',
      PixelRepresentation: data instanceof Uint8Array ? 0 : 1,
      Modality: modality,
      FrameOfReferenceUID: frame,
      ImageOrientationPatient: [1, 0, 0, 0, 1, 0],
      PixelSpacing: [spacing[1], spacing[0]],
      Columns: dimensions[0],
      Rows: dimensions[1],
      voiLut: [],
      VOILUTFunction: 'LINEAR',
    },
  })
  const scalars = vtkDataArray.newInstance({ values: data, numberOfComponents: 1 })
  // Keep the transfer range fixed while previously missing slices arrive.
  if (data instanceof Int16Array) scalars.setRange({ min: -32768, max: 32767 }, 0)
  if (data instanceof Uint8Array) scalars.setRange({ min: 0, max: 255 }, 0)
  volume.imageData!.getPointData().setScalars(scalars)
  cache.putVolumeSync(id, volume)
  return { volume, scalars, users: 0, staged: false }
}
export function retain(grid: Grid, data: Samples, v: Volume, staging = false) {
  const entry =
    active.get(data) ?? create(grid, data, v.key, data instanceof Uint8Array ? 'SEG' : v.hu ? 'CT' : 'MR')
  if (entry.staged && !staging) {
    // Full publication can overtake a scheduled partial upload. Invalidate
    // once for every view sharing the same verified array, never per frame.
    entry.scalars.modified()
    entry.volume.imageData!.modified()
  }
  entry.staged = staging
  active.set(data, entry)
  entry.users++
  return {
    data: entry.volume.imageData!,
    id: entry.volume.volumeId,
    release() {
      entry.users--
      if (entry.users > 0) return
      queueMicrotask(() => {
        if (entry.users || active.get(data) !== entry) return
        active.delete(data)
        entry.volume.removeFromCache()
        entry.volume.voxelManager?.clear()
        entry.scalars.delete()
      })
    },
  }
}
export function retainMask(v: Volume) {
  return v.labels.length ? retain(v, v.labels, v) : retain({ dims: [1, 1, 1], spacing: [1, 1, 1] }, empty, v)
}
export const activeGrids = () => active.size

/** A tiny, nearest-filtered parameter texture for the vtk reslice mapper.
 * Row 0 is the unmodified ID lookup (256 entries), row 1 display settings.
 * Neither the labels nor the medical intensities are rewritten for display. */
export function palette() {
  const values = new Float32Array(256 * 2 * 4)
  const data = vtkImageData.newInstance()
  data.setDimensions(256, 2, 1)
  const array = vtkDataArray.newInstance({ values, numberOfComponents: 4 })
  data.getPointData().setScalars(array)
  return {
    values,
    data,
    modified() {
      array.modified()
      data.modified()
    },
    release() {
      array.delete()
      data.delete()
    },
  }
}
