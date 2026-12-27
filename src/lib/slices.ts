import type { Grid, V } from './space'
import type { SourceVolume } from './volume'

export type PartialImage = { image: SourceVolume; ready: number }
type Feed = { current?: PartialImage; watch: Set<() => void> }
const feeds = new WeakMap<SourceVolume, Feed>()
let enabled = false
export function enableSlices(value: boolean) {
  enabled = value
}
export async function sliceProofs() {
  if (
    !enabled ||
    !globalThis.crypto?.subtle ||
    typeof DecompressionStream === 'undefined' ||
    new Uint16Array(Uint8Array.of(1, 0).buffer)[0] !== 1
  )
    return
  // If the optional index is missing (e.g. an interrupted PWA update),
  // require the original whole-file validation instead of trusting the stream.
  try {
    return (await import('virtual:anatoslice-slice-proofs')).default
  } catch {
    return
  }
}
function feed(source: SourceVolume) {
  let hit = feeds.get(source)
  if (!hit) feeds.set(source, (hit = { watch: new Set() }))
  return hit
}
export const partial = (source: SourceVolume) => feeds.get(source)?.current
export function observeSlices(source: SourceVolume, update: () => void) {
  const channel = feed(source)
  channel.watch.add(update)
  return () => {
    channel.watch.delete(update)
  }
}
export function publishBatch(updates: [SourceVolume, PartialImage?][]) {
  // Both registered sequences must expose the same verified z interval
  // even to synchronous observers (including the scalar readout).
  const batch = updates.map(([source, value]) => {
    const channel = feed(source)
    channel.current = value
    return channel
  })
  for (const channel of batch) channel.watch.forEach((callback) => callback())
}
export function sourceAt(source: SourceVolume, p: V) {
  if (!enabled) return source
  const stage = partial(source)
  return stage && p[2] <= (stage.ready - 1) * stage.image.spacing[2] ? stage.image : source
}
export async function digest(bytes: Uint8Array<ArrayBuffer>) {
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, '0')).join('')
}

/** Decode a single NIfTI HTTP response, including hosts which already expanded
 * the gzip body. Publish only whole, verified slices. Never make missing data
 * look like real zero-valued voxels. The original whole-file check runs too. */
export async function readSlices(
  stream: ReadableStream<Uint8Array<ArrayBuffer>>,
  grid: Grid,
  proofs: string[],
  signal: AbortSignal,
  onBatch: (value: PartialImage) => void,
): Promise<SourceVolume> {
  const [x, y, z] = grid.dims,
    stride = x * y * 2
  if (proofs.length !== z + 1 || stride * z > 220e6) throw Error('Bad slice index')
  const raw = new Uint8Array(352 + stride * z)
  const image: SourceVolume = {
    dims: grid.dims,
    spacing: grid.spacing,
    values: new Int16Array(raw.buffer, 352),
  }
  const reader = stream.getReader()
  let end = 0,
    verified = -1
  const cancel = () => {
    void reader.cancel().catch(() => {})
  }
  signal.addEventListener('abort', cancel, { once: true })
  try {
    for (;;) {
      signal.throwIfAborted()
      const block = await reader.read()
      if (block.done) break
      const chunk = block.value
      if (end + chunk.byteLength > raw.length) throw Error('Oversized NIfTI')
      raw.set(chunk, end)
      end += chunk.byteLength
      if (end < 352) continue
      const complete = Math.floor((end - 352) / stride)
      if (verified === -1) {
        if ((await digest(raw.subarray(0, 352))) !== proofs[0]) throw Error('NIfTI header digest mismatch')
        verified = 0
      }
      if (complete === verified) continue
      const tasks: Promise<void>[] = []
      for (let i = verified; i < complete; i++) {
        tasks.push(
          digest(raw.subarray(352 + i * stride, 352 + (i + 1) * stride)).then((hash) => {
            if (hash !== proofs[i + 1]) throw Error('Slice digest mismatch at z=' + i)
          }),
        )
      }
      await Promise.all(tasks)
      signal.throwIfAborted()
      verified = complete
      onBatch({ image, ready: verified })
    }
    signal.throwIfAborted()
    if (verified !== z || end !== raw.length) throw Error('Incomplete slice stream')
    return image
  } catch (err) {
    cancel()
    throw err
  } finally {
    signal.removeEventListener('abort', cancel)
    reader.releaseLock()
  }
}
