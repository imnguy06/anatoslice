import { it, expect, beforeEach, vi, afterEach } from 'vitest'
import { OrthographicCamera, BoxGeometry } from 'three'
import { axes, plane, voxelToWorld, linearIndex, midpoint } from '../src/lib/space'
import type { Grid, V, Angles } from '../src/lib/space'
import { fastSlice } from '../src/lib/fast'
import { frame, toWorld } from '../src/lib/reslice'
import { compose, depthPick, makeDepth, raster } from '../src/lib/depth'
import { get, change } from '../src/stores/study'
import type { Volume } from '../src/lib/volume'
import { labelAt, nearestLabelPoint } from '../src/lib/volume'
import { restoreMarks, updateMarks, undoMark } from '../src/stores/annotations'
import type { Mark } from '../src/lib/marks'
import { markKey, distance } from '../src/lib/marks'
import manifest from '../public/volumes/thorax/manifest.json'

const grid: Grid = { dims: [11, 11, 11], spacing: [1, 1, 1] }
const values = Int16Array.from(
  { length: 1331 },
  (_, i) => (i % 11) + 3 * (Math.floor(i / 11) % 11) + 9 * Math.floor(i / 121),
)
const vol: Volume = {
  ...grid,
  key: 'phantom',
  quality: 'full',
  image: { ...grid, values },
  hu: true,
  labels: new Uint8Array(values.length),
  modality: 'CT',
}
function rgba(width: number, height: number) {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) } as ImageData
}
beforeEach(() => {
  vol.labels.fill(0)
  change({
    volume: vol,
    point: [5, 5, 5],
    selected: 0,
    hovered: 0,
    marks: [],
    ww: 255,
    wl: 127.5,
    tilt: [0, 0],
    axis: 'axial',
    quarter: 0,
    flip: false,
    zoom: 1,
    pan: [0, 0],
    invert: false,
    isLocal: false,
  })
})
afterEach(() => vi.unstubAllGlobals())
for (const a of axes)
  it('CPU samples an affine intensity phantom with no left/right inversion: ' + a, () => {
    for (const tilt of [
      [0, 0],
      [13, -23],
    ] as Angles[]) {
      const f = frame(vol, a, 35, 37, { ...get(), tilt })
      let data: ImageData
      const canvas = {
        getContext: () => ({
          createImageData: rgba,
          putImageData: (im: ImageData) => {
            data = im
          },
        }),
      }
      const render = fastSlice(canvas as unknown as HTMLCanvasElement, vol)
      render.render(f)
      for (const [col, row] of [
        [17, 18],
        [13, 18],
        [21, 18],
        [17, 15],
        [18, 21],
      ]) {
        const [x, y, z] = toWorld([col + 0.5, row + 0.5], f)
        const actual = data!.data[(row * 35 + col) * 4]
        expect(Math.abs(actual - (x + 3 * y + 9 * z))).toBeLessThan(0.51)
      }
      render.dispose()
    }
  })
it('depth peeling, picking, clip side and a mask-based cap use patient millimetres', () => {
  const b = makeDepth(11, 11)
  const cam = new OrthographicCamera(-5.5, 5.5, 5.5, -5.5, 0.5, 100)
  cam.position.set(5, 5, 25)
  cam.lookAt(5, 5, 5)
  cam.updateMatrixWorld()
  const boxes = [
    { id: 1, geometry: new BoxGeometry(3, 3, 2).translate(5, 5, 7) },
    { id: 3, geometry: new BoxGeometry(2, 2, 2).translate(5, 5, 2) },
  ]
  raster(b, cam, boxes)
  const slice = plane(grid, midpoint(grid), 'axial')
  const pick = () => depthPick(b, 0.5, 0.5)
  const show = (side: 1 | -1, cap: boolean) => {
    compose(b, rgba(11, 11), vol, slice, { ...get(), planeVisible: cap, clip: 'cut', cutSide: side })
  }
  show(1, false)
  expect(pick().id).toBe(1)
  expect(pick().p).toEqual([5, 5, 8])
  show(-1, false)
  expect(pick().id).toBe(3)
  expect(pick().p).toEqual([5, 5, 3])
  vol.labels[linearIndex([5, 5, 5], grid)] = 8
  show(-1, true)
  expect(pick().id).toBe(8)
  expect(pick().p).toEqual([5, 5, 5])
  expect(pick().frontCap).toBe(true)
})
it('surface selections snap across a sub-voxel gap only to a neighboring voxel of that label', () => {
  const p: V = [5, 4.49, 5]
  vol.labels[linearIndex([5, 5, 5], grid)] = 8
  const spot = nearestLabelPoint(p, vol, 8)
  expect(labelAt(vol, spot)).toBe(8)
  expect(distance(spot, p)).toBeLessThan(0.02)
  expect(nearestLabelPoint(p, vol, 3)).toEqual(p)
  expect(nearestLabelPoint([5, 5, 5], vol, 8)).toEqual([5, 5, 5])
})
it('marks remain in mm when zoomed or flipped and do not bleed across slices', () => {
  const p = voxelToWorld([2, 3, 5], vol)
  expect(distance(p, [5, 7, 5])).toBe(5)
  const key = () => markKey(frame(vol, 'axial', 500, 400, get()))
  const base = key()
  change({ zoom: 2.2, quarter: 3, flip: true, pan: [20, 40] })
  expect(key()).toBe(base)
  get().setSlice(6)
  expect(key()).not.toBe(base)
  change({ tilt: [15, 0] })
  expect(key()).toContain('axial:15:0:')
})
it('only built-in data may save marks, and undo updates persisted marks', () => {
  let stored = ''
  const setItem = vi.fn((_: string, text: string) => {
    stored = text
  })
  vi.stubGlobal('localStorage', { getItem: () => stored, setItem })
  const atlas = { ...vol, key: 'thorax', meta: manifest as unknown as Volume['meta'] }
  const mark: Mark = { key: 'thorax:axial:0:0:3', kind: 'note', a: [0, 0, 3], b: [0, 0, 3], text: 'A' }
  change({ volume: atlas })
  updateMarks([mark])
  expect(restoreMarks(atlas)).toEqual([mark])
  undoMark()
  expect(restoreMarks(atlas)).toHaveLength(0)
  change({ volume: { ...vol, key: 'local' }, isLocal: true })
  updateMarks([{ ...mark, text: 'private' }])
  expect(setItem).toHaveBeenCalledTimes(2)
  expect(stored).not.toContain('private')
  expect(restoreMarks(get().volume)).toEqual([])
})
