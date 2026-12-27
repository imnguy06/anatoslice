import { afterEach, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import manifest from '../public/volumes/thorax/manifest.json'
import brain from '../public/volumes/brain/manifest.json'
import type { Grid } from '../src/lib/space'
import { type Volume, scalar, upgrade } from '../src/lib/volume'
import {
  enableSlices,
  observeSlices,
  partial,
  publishBatch,
  readSlices,
  sliceProofs,
} from '../src/lib/slices'

const grid: Grid = { dims: [2, 2, 3], spacing: [1, 1, 1.5] }
const raw = new Uint8Array(352 + 24)
new Int16Array(raw.buffer, 352).set([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])
const sha = (a: Uint8Array) => createHash('sha256').update(a).digest('hex')
const proofs = [sha(raw.subarray(0, 352)), ...[352, 360, 368].map((k) => sha(raw.subarray(k, k + 8)))]
function pieces(...chunks: Uint8Array<ArrayBuffer>[]) {
  return new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(c) {
      for (const a of chunks) c.enqueue(a)
      c.close()
    },
  })
}
const fake = (): Volume => ({
  ...grid,
  image: { ...grid, values: new Int16Array(12).fill(-87) },
  labels: new Uint8Array(12),
  key: 'unit',
  modality: 'CT',
  hu: true,
  quality: 'low',
})
afterEach(() => {
  enableSlices(false)
  vi.unstubAllGlobals()
})

it('publishes only verified complete slices and never reads a padded voxel', async () => {
  enableSlices(true)
  const v = fake(),
    signals: number[] = []
  const stop = observeSlices(v.image, () => signals.push(partial(v.image)?.ready ?? 0))
  const source = await readSlices(
    pieces(raw.slice(0, 22), raw.slice(22, 359), raw.slice(359, 360), raw.slice(360)),
    grid,
    proofs,
    new AbortController().signal,
    (part) => {
      publishBatch([[v.image, part]])
      expect(scalar(v, [0, 0, 0])).toBe(4)
      expect(scalar(v, [0, 0, 3])).toBe(part.ready === 3 ? 12 : -87)
    },
  )
  expect([...source.values]).toEqual([...new Int16Array(raw.buffer, 352)])
  publishBatch([[v.image]])
  stop()
  publishBatch([[v.image]])
  expect(signals).toEqual([1, 3, 0])
  expect(scalar(v, [0, 0, 0])).toBe(-87)
})
it('does not publish corrupt slices, malformed headers, truncated bodies or extra bytes', async () => {
  for (const [pos, message] of [
    [10, /header/],
    [361, /z=1/],
    [-1, /Incomplete/],
    [376, /Oversized/],
  ] as const) {
    // Preserve all valid slice bytes in the oversized fixture. Otherwise
    // the preceding digest check would correctly reject the first slice.
    const data = pos === -1 ? raw.slice(0, 375) : pos === 376 ? Uint8Array.of(...raw, 0) : raw.slice()
    if (pos >= 0) data[pos]++
    const updates: number[] = []
    await expect(
      readSlices(
        pieces(data.slice(0, 360), data.slice(360)),
        grid,
        proofs,
        new AbortController().signal,
        (batch) => updates.push(batch.ready),
      ),
    ).rejects.toThrow(message)
    expect(updates.every((count) => count < 3)).toBe(true)
    if (pos === 10) expect(updates).toHaveLength(0)
    if (pos === 361) expect(updates).toEqual([1])
  }
})
it('cancels a pending reader when changing lessons', async () => {
  const control = new AbortController()
  let cancelled = false
  const pending = new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(c) {
      c.enqueue(raw.slice(0, 360))
    },
    cancel() {
      cancelled = true
    },
  })
  await expect(readSlices(pending, grid, proofs, control.signal, () => control.abort())).rejects.toThrow(
    /abort/i,
  )
  expect(cancelled).toBe(true)
})
it('the original compressed and HTTP-decoded thorax CT both reproduce every native sample', async () => {
  enableSlices(true)
  const v = { ...fake(), dims: manifest.dims, spacing: manifest.spacing, meta: manifest } as unknown as Volume
  const bytes = readFileSync('public/' + manifest.ct.url),
    inflated = gunzipSync(bytes)
  expect((await sliceProofs())?.[manifest.ct.sha256]).toHaveLength(manifest.dims[2] + 1)
  for (const input of [bytes, inflated]) {
    vi.stubGlobal('fetch', async () => new Response(new Uint8Array(input)))
    let high = 0
    const unwatch = observeSlices(v.image, () => {
      high = Math.max(high, partial(v.image)?.ready ?? 0)
    })
    const full = await upgrade(v, new AbortController().signal, () => {})
    unwatch()
    expect(full.quality).toBe('full')
    expect(full.labels).toBe(v.labels)
    expect(partial(v.image)).toBeUndefined()
    expect(high).toBe(manifest.dims[2])
    expect(
      Buffer.from(
        full.image.values.buffer,
        full.image.values.byteOffset,
        full.image.values.byteLength,
      ).equals(inflated.subarray(352)),
    ).toBe(true)
  }
}, 30000)

it('publishes paired T1 and T2 only through the last slice verified in both', async () => {
  enableSlices(true)
  const seq = (presetId: string) =>
    ({
      ...fake(),
      dims: brain.dims,
      spacing: brain.spacing,
      meta: brain,
      modality: 'MRI ' + presetId,
      hu: false,
      window: { ww: 1, wl: 1, presetId },
    }) as unknown as Volume
  const first = seq('T1'),
    other = seq('T2')
  first.partner = other
  const observations: number[][] = []
  const stop = observeSlices(first.image, () =>
    observations.push([first, other].map((s) => partial(s.image)?.ready ?? 0)),
  )
  const { T1, T2 } = brain.sequences
  const data = gunzipSync(readFileSync('public/' + T2.image.url))
  const boundary = 352 + 23 * brain.dims[0] * brain.dims[1] * 2
  let release!: () => void
  const delayed = new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(controller) {
      controller.enqueue(new Uint8Array(data.subarray(0, boundary)))
      release = () => {
        controller.enqueue(new Uint8Array(data.subarray(boundary)))
        controller.close()
      }
    },
  })
  const fast = gunzipSync(readFileSync('public/' + T1.image.url))
  vi.stubGlobal(
    'fetch',
    async (url: string) => new Response(url.endsWith(T2.image.url) ? delayed : new Uint8Array(fast)),
  )
  const pending = upgrade(first, new AbortController().signal, () => {})
  await vi.waitFor(() => expect(observations).toEqual([[23, 23]]), { timeout: 15000 })
  release()
  const full = await pending
  stop()
  expect(observations).toEqual([
    [23, 23],
    [brain.dims[2], brain.dims[2]],
    [0, 0],
  ])
  expect(full.partner?.quality).toBe('full')
  expect(full.partner?.labels).toBe(other.labels)
  expect(full.labels).toBe(first.labels)
}, 30000)

it('withdraws native data and keeps the preview on whole-file verification failure', async () => {
  enableSlices(true)
  const bad = { ...manifest, ct: { ...manifest.ct, rawSha256: '0'.repeat(64) } }
  const v = { ...fake(), dims: manifest.dims, spacing: manifest.spacing, meta: bad } as unknown as Volume
  const data = gunzipSync(readFileSync('public/' + manifest.ct.url))
  let resume!: () => void
  const wait = new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(controller) {
      controller.enqueue(new Uint8Array(data))
      resume = () => controller.close()
    },
  })
  vi.stubGlobal('fetch', async () => new Response(wait))
  const pending = upgrade(v, new AbortController().signal, () => {})
  await vi.waitFor(() => expect(partial(v.image)?.ready).toBe(manifest.dims[2]), { timeout: 15000 })
  enableSlices(false)
  expect(scalar(v, [0, 0, 0])).toBe(-87)
  enableSlices(true)
  resume()
  await expect(pending).rejects.toThrow(/Digest mismatch/)
  expect(partial(v.image)).toBeUndefined()
  expect(scalar(v, [0, 0, 0])).toBe(-87)
}, 30000)
