import { asset, primary } from './catalog'
import { openingCT } from './openingCT'
import type { FileInfo, Manifest, Dataset } from './catalog'
import type { Grid, V } from './space'
import { linearIndex, worldToVoxel, clamp } from './space'
import { gunzip } from './inflate'
import { digest, publishBatch, readSlices, sliceProofs, sourceAt, type PartialImage } from './slices'

export type SourceVolume = Grid & { values: Int16Array | Float32Array }
export type Windowing = { ww: number; wl: number; presetId: string }
export type Volume = Grid & {
  image: SourceVolume
  labels: Uint8Array
  meta?: Manifest
  model?: ArrayBuffer
  quality: 'low' | 'full'
  modality: string
  hu: boolean
  key: string
  /** Same physical frame and voxel grid only. Never used for independent patients. */
  partner?: Volume
  window?: Windowing
  signalScale?: number
  resampled?: boolean
  mono1?: boolean
  format?: 'nifti' | 'dicom'
}
export const intensity = (v: Volume, n: number) =>
  v.signalScale ? (n * v.signalScale).toFixed(2) : v.hu ? String(Math.round(n)) : String(Number(n.toFixed(3)))
export const units = (v: Volume) => (v.hu ? 'HU' : v.modality === 'MRI ADC' ? 'µm²/s' : 'a.u.')
export function sameGrid(a: Grid, b: Grid) {
  return a.dims.every((n, k) => b.dims[k] === n && Math.abs(a.spacing[k] - b.spacing[k]) < 0.0001)
}
export function scalar(v: Volume, p: V) {
  const image = sourceAt(v.image, p)
  return image.values[linearIndex(p, image)]
}
export const labelAt = (v: Volume, p: V) => v.labels[linearIndex(p, v)] || 0
/** Marching-cubes surfaces lie between voxel centres. Preserve the picked
 * geometry unless it fell just outside the matching nearest-neighbor cell. */
export function nearestLabelPoint(p: V, v: Volume, id: number): V {
  if (!id || labelAt(v, p) === id) return p
  const [x, y, z] = worldToVoxel(p, v).map(Math.round)
  let best = Infinity,
    result = p
  const [w, h, d] = v.dims
  for (let k = Math.max(0, z - 1); k <= Math.min(d - 1, z + 1); k++)
    for (let j = Math.max(0, y - 1); j <= Math.min(h - 1, y + 1); j++)
      for (let i = Math.max(0, x - 1); i <= Math.min(w - 1, x + 1); i++) {
        if (v.labels[i + w * (j + h * k)] !== id) continue
        const q = [i, j, k].map((n, l) =>
          clamp(p[l], (n - 0.4999) * v.spacing[l], (n + 0.4999) * v.spacing[l]),
        ) as V
        const dist = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2
        if (dist < best) {
          best = dist
          result = q
        }
      }
  return result
}
/** NVImage provides NIfTI decoding, scaling metadata and orientation. Hand
 * the native grid to the reslicer, keeping physical extent at preview LOD. */
export async function nifti(buffer: ArrayBuffer): Promise<SourceVolume> {
  const [{ NVImage }, raw] = await Promise.all([import('@niivue/niivue'), gunzip(buffer)])
  const im = await NVImage.loadFromUrl({ url: raw, name: 'volume.nii', percentileFrac: 0 })
  const h = im.hdr
  if (!h || !im.img || !im.dimsRAS || !im.pixDimsRAS || !im.matRAS) throw Error('Missing NIfTI grid')
  if (!(h.sform_code || h.qform_code) || h.dims[4] > 1) throw Error('Need an oriented 3D NIfTI')
  const dims = Array.from(im.dimsRAS.slice(1, 4)) as V
  const spacing = Array.from(im.pixDimsRAS.slice(1, 4)).map(Math.abs) as V
  // Published atlases are already in the canonical grid by construction.
  if (
    (h.xyzt_units & 7) !== 2 ||
    Array.from(im.matRAS).some(
      (v, i) => i < 12 && i % 4 !== 3 && Math.abs(v - (i % 5 === 0 ? spacing[i / 5] : 0)) > 0.0001,
    )
  )
    throw Error('Atlas must be RAS, millimetres')
  const count = dims.reduce((a, b) => a * b, 1)
  if (dims.some((n) => n < 1 || n > 2048) || spacing.some((n) => !(n > 0)) || count > 110e6)
    throw Error('Unsupported voxel grid')
  const data = im.img2RAS()
  if (data.length !== count) throw Error('Only scalar 3D images are supported')
  const slope = h.scl_slope || 1,
    intercept = h.scl_inter || 0
  const values =
    data instanceof Int16Array && slope === 1 && intercept === 0
      ? data
      : Float32Array.from(data, (n) => n * slope + intercept)
  return { dims, spacing, values }
}
export async function download(file: FileInfo, signal: AbortSignal, onBytes: (delta: number) => void) {
  const response = await fetch(asset(file.url), { signal })
  if (!response.ok || !response.body) throw Error(file.url + ' HTTP ' + response.status)
  return checked(response.body, file, onBytes)
}
async function checked(
  body: ReadableStream<Uint8Array<ArrayBuffer>>,
  file: FileInfo,
  onBytes: (n: number) => void,
) {
  // Some hosts serve *.nii.gz as bytes, others attach Content-Encoding and
  // return an already-inflated body. Check the body itself, not just the header.
  const reader = body.getReader()
  let data = new Uint8Array(file.bytes)
  let offset = 0
  for (;;) {
    const next = await reader.read()
    if (next.done) break
    if (offset === 0 && file.rawBytes && next.value[0] !== 31) data = new Uint8Array(file.rawBytes)
    if (offset + next.value.length > data.length) {
      await reader.cancel()
      throw Error('Size mismatch: ' + file.url)
    }
    data.set(next.value, offset)
    offset += next.value.byteLength
    onBytes((next.value.byteLength * file.bytes) / data.length)
  }
  if (offset !== data.length) throw Error('Incomplete ' + file.url)
  const decoded = file.rawBytes && data.length === file.rawBytes
  if (crypto.subtle) {
    const sha = await digest(data)
    if (sha !== (decoded ? file.rawSha256 : file.sha256)) throw Error('Digest mismatch: ' + file.url)
  }
  return data.buffer
}
export async function openAtlas(
  d: Dataset,
  signal: AbortSignal,
  progress: (n: number) => void,
  role: 'study' | 'control2d' = 'study',
): Promise<Volume> {
  const response = await fetch(asset(d.manifest), { signal })
  if (!response.ok) throw Error('Manifest ' + response.status)
  const m: Manifest = await response.json()
  if (m.convention !== 'RAS' || d.id !== m.id) throw Error('Invalid atlas convention')
  let loaded = 0
  const mr = m.sequences
  if (!!mr !== (d.modality === 'MRI')) throw Error('Modality mismatch')
  const available = Object.keys(mr ?? {})
  if (mr && (![1, 2].includes(available.length) || !available.includes(d.defaultPreset)))
    throw Error('Missing sequence')
  if (Boolean(m.illustration) !== (d.modality === 'X-ray')) throw Error('Invalid study type')
  // Independent reference panes never render a 3D surface or a second
  // sequence. Select by preset, not by JSON key order. Keep the real mask.
  const reference = role === 'control2d' && !m.illustration
  const ids = mr && reference ? [d.defaultPreset] : available
  const files = mr ? ids.map((k) => mr[k].preview) : m.illustration ? [] : [m.preview!]
  const bytes = (reference ? 0 : m.model.bytes) + m.labels.bytes + files.reduce((n, f) => n + f.bytes, 0)
  const tick = (n: number) => {
    loaded += n
    progress(Math.floor((loaded / bytes) * 98))
  }
  const [images, mask, model] = await Promise.all([
    Promise.all(files.map((file) => download(file, signal, tick).then((b) => nifti(b)))),
    download(m.labels, signal, tick).then((b) => gunzip(b)),
    reference ? undefined : download(m.model, signal, tick),
  ])
  const labels = new Uint8Array(mask, 352)
  // For stills this grid belongs solely to the teaching model. There is no
  // synthetic scan to scroll, sample or measure on a single radiograph.
  const image = images[0] ?? { dims: m.dims, spacing: m.spacing, values: new Int16Array(0) }
  const other = images[1]
  if (
    labels.length !== m.dims.reduce((a, b) => a * b, 1) ||
    (other && !sameGrid(image, other)) ||
    m.dims.some((n, k) => Math.abs((image.dims[k] - 1) * image.spacing[k] - (n - 1) * m.spacing[k]) > 0.01)
  )
    throw Error('Inconsistent grid')
  const common: Volume = {
    meta: m,
    dims: m.dims,
    spacing: m.spacing,
    labels,
    image,
    model,
    quality: m.illustration ? 'full' : 'low',
    modality: d.modality,
    hu: d.modality === 'CT',
    key: m.id,
  }
  if (!mr) return common
  const sequence = (id: string, source: SourceVolume): Volume => ({
    ...common,
    image: source,
    modality: 'MRI ' + id,
    signalScale: mr[id].signalScale,
    window: { ww: mr[id].width, wl: mr[id].level, presetId: id },
  })
  const first = sequence(ids[0], image)
  if (!other) return first
  const second = sequence(ids[1], other)
  return d.defaultPreset === ids[1] ? { ...second, partner: first } : { ...first, partner: second }
}
export async function upgrade(v: Volume, signal: AbortSignal, tick: (p: number) => void): Promise<Volume> {
  const m = v.meta!
  if (m.illustration) return v
  let n = 0
  const file = (volume: Volume) => (m.sequences ? m.sequences[volume.window!.presetId].image : m.ct!)
  const size = file(v).bytes + (v.partner ? file(v.partner).bytes : 0)
  const proofs = await sliceProofs()
  signal.throwIfAborted()
  const pair = v.partner ? [v, v.partner] : [v]
  const streaming = proofs && pair.every((vol) => proofs[file(vol).sha256])
  const transfer = streaming ? new AbortController() : undefined
  const cancel = () => transfer?.abort()
  if (transfer) signal.addEventListener('abort', cancel, { once: true })
  const stages = new Map<Volume, PartialImage>()
  let shown = 0
  let closed = false
  const update = (vol: Volume, value: PartialImage) => {
    if (closed) return
    stages.set(vol, value)
    const ready = Math.min(...pair.map((p) => stages.get(p)?.ready ?? 0))
    if (!ready || ready === shown || signal.aborted) return
    shown = ready
    publishBatch(pair.map((p) => [p.image, { image: stages.get(p)!.image, ready }]))
  }
  const load = async (vol: Volume): Promise<Volume> => {
    const info = file(vol)
    const progress = (k: number) => {
      n += k
      tick(Math.floor((98 * n) / size))
    }
    let image: SourceVolume
    const stop = transfer?.signal ?? signal
    const shared =
      m.id === primary.id && info === m.ct ? await openingCT(info, stop).catch(() => undefined) : undefined
    stop.throwIfAborted()
    const response = shared ?? (await fetch(asset(info.url), { signal: stop }))
    if (!response.ok || !response.body) throw Error(info.url + ' HTTP ' + response.status)
    if (streaming && transfer) {
      const [whole, partial] = response.body.tee()
      // Use the magic byte rather than Content-Encoding. CDNs may remove
      // that header even when the received bytes are already decompressed.
      const reader = partial.getReader()
      const first = await reader.read()
      if (!first.value) throw Error('Empty ' + info.url)
      const combined = new ReadableStream<Uint8Array<ArrayBuffer>>({
        start(controller) {
          controller.enqueue(first.value!)
        },
        async pull(controller) {
          const chunk = await reader.read()
          if (chunk.done) controller.close()
          else controller.enqueue(chunk.value)
        },
        cancel: () => reader.cancel(),
      })
      const raw = first.value[0] === 31 ? combined.pipeThrough(new DecompressionStream('gzip')) : combined
      const [decoded] = await Promise.all([
        readSlices(raw, vol, proofs[info.sha256], transfer.signal, (value) => update(vol, value)),
        checked(whole, info, progress),
      ])
      image = decoded
    } else image = await nifti(await checked(response.body, info, progress))
    if (!sameGrid(m, image)) throw Error('Wrong volume grid')
    return { ...vol, image, quality: 'full' }
  }
  try {
    const [main, partner] = await Promise.all(pair.map(load))
    return partner ? { ...main, partner } : main
  } finally {
    closed = true
    if (transfer) {
      // A failure in either sequence invalidates the whole upgrade.
      signal.removeEventListener('abort', cancel)
      cancel()
      publishBatch(pair.map((p) => [p.image]))
    }
  }
}
