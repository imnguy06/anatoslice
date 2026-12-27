import { get, change } from './study'
import { loadStored, saveStored } from '../lib/learning'
import type { Mark } from '../lib/marks'
import { axes, relative } from '../lib/space'
import type { Axis, Angles } from '../lib/space'
import type { Volume } from '../lib/volume'
import { disease, mapControl } from '../lib/pathology'

/** Keys come only from the bundled study manifest. Local names, voxels, UIDs
 * and marks (including free text) must never go to persistent storage. */
const storage = (v?: Volume) =>
  v?.meta && v.key !== 'local' ? 'marks.' + v.key + '.' + v.meta.labels.sha256.slice(0, 12) : ''
export function restoreMarks(v?: Volume): Mark[] {
  const key = storage(v)
  if (!key) return []
  const data = loadStored<Mark[]>(key, [])
  const valid = (p: number[]) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)
  return Array.isArray(data)
    ? data
        .filter(
          (m) =>
            m &&
            typeof m.key === 'string' &&
            m.key.split(':').length === 5 &&
            axes.includes(m.key.split(':')[1] as Axis) &&
            m.key
              .split(':')
              .slice(2)
              .every((n) => Number.isFinite(+n)) &&
            ['measure', 'note', 'arrow', 'hu'].includes(m.kind) &&
            valid(m.a) &&
            valid(m.b) &&
            (!m.text || (typeof m.text === 'string' && m.text.length <= 72)),
        )
        .slice(-250)
    : []
}
export function updateMarks(next: Mark[]) {
  const s = get(),
    key = storage(s.volume)
  const marks = next.slice(-250)
  change({ marks, marksSaved: s.isLocal || !key || saveStored(key, marks) })
}
export function undoMark() {
  const { marks } = get()
  if (marks.length) updateMarks(marks.slice(0, -1))
}
export function locateMark(mark: Mark) {
  const s = get()
  if (!s.volume) return
  const [id, name, u, v] = mark.key.split(':')
  const ref = s.referenceVolume?.key === id ? s.referenceVolume : null
  if (!ref && s.volume.key !== id) return
  const point = ref
    ? s.mode === 'pathology'
      ? mapControl(mark.b, disease(s.caseId), s.volume, ref, true)
      : relative(mark.b, ref, s.volume)
    : mark.b
  const tilt: Angles = [Number(u), Number(v)]
  change({
    axis: name as Axis,
    tilt,
    point,
    max: '',
    layout: ref ? 'pair' : s.layout,
    pathSplit: ref && s.mode === 'pathology' ? true : s.pathSplit,
    modal: 'none',
    pan: [0, 0],
    zoom: 1,
    tool: 'select',
    showCross: true,
    showMarker: true,
  })
}
