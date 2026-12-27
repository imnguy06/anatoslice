import list from '../data/pathology.json'
import attributions from '../data/attribution.json'
import reading from '../data/pathology-checklists.json'
import type { Both, Citation } from './catalog'
import type { Review } from './learning'
import { shuffle } from './learning'
import { bounds, limit, voxelToWorld } from './space'
import type { V, Grid } from './space'
import { labelAt, type Volume } from './volume'

export type Credit = Citation & {
  id: string
  sourceId: string
  additionalSource?: string
  author: string
  source: string
  license: string
  licenseUrl: string
  accessed: string
  study: string
  derivativeLicense: string
  changes: Both
  image?: string | null
}
export type Disease = (typeof list)[number]
export const diseases: Disease[] = list
export const credits: Credit[] = attributions
export const readingLists = reading
export const disease = (id: string) => diseases.find((c) => c.id === id)!
export const credit = (id: string) => credits.find((c) => c.id === id)
// Resolve the actual pane, not the current lesson: a comparison can show a
// different subject and the atlas T2 has a different licence from its T1.
export function volumeCredit(v: Volume, model = false): Credit | undefined {
  if (!v.meta) return
  const c = disease(v.key)
  if (model && c?.modelCredit) return credit(c.modelCredit)
  if (v.key === 'brain' && !model && v.modality === 'MRI T2') return credit('brain-t2')
  return credit(v.key) ?? c ?? credits.find((x) => x.study === v.meta?.study)
}
export const systems: Record<string, Both> = {
  neuro: { vi: 'Thần kinh', en: 'Neurology' },
  chest: { vi: 'Ngực', en: 'Chest' },
  abdomen: { vi: 'Bụng và chậu', en: 'Abdomen and pelvis' },
  msk: { vi: 'Cơ xương khớp', en: 'Musculoskeletal' },
}
export const levels: Record<string, Both> = {
  basic: { vi: 'Cơ bản', en: 'Basic' },
  intermediate: { vi: 'Trung bình', en: 'Intermediate' },
  advanced: { vi: 'Nâng cao', en: 'Advanced' },
}
export const modalities: Record<string, Both> = {
  CT: { vi: 'CT', en: 'CT' },
  MRI: { vi: 'MRI', en: 'MRI' },
  'X-ray': { vi: 'X-quang', en: 'X-ray' },
}
export const studyTypes: Record<string, Both> = {
  volume: { vi: 'Ca đầy đủ lát cắt', en: 'Full volume case' },
  still: { vi: 'Ca ảnh minh họa', en: 'Illustrative still' },
}
export const pathWarning = {
  vi: 'Ca minh họa phục vụ học tập, không dùng chẩn đoán.',
  en: 'Illustrative teaching case, not for diagnosis.',
}

// Different subjects are never superimposed. Map each half interval on
// either side of a documented regional landmark. This is invertible for
// scrolling/picking and explicitly *not* a medical registration.
export function mapControl(point: V, c: Disease, scan: Grid, atlas: Grid, inverse = false): V {
  const a = voxelToWorld(c.initialPoint as V, scan),
    b = voxelToWorld(c.controlAnchor as V, atlas)
  const [from, to, src, dest] = inverse ? ([b, a, atlas, scan] as const) : ([a, b, scan, atlas] as const)
  const s = bounds(src),
    d = bounds(dest)
  return limit(
    point.map((x, i) =>
      x <= from[i]
        ? (x * to[i]) / Math.max(1e-8, from[i])
        : to[i] + ((x - from[i]) * (d[i] - to[i])) / Math.max(1e-8, s[i] - from[i]),
    ) as V,
    dest,
  )
}
export function matchesTarget(c: Disease, v: Volume, pin: V) {
  if (c.dataType === 'volume') return labelAt(v, pin) === c.lesion
  // Illustrative ellipse in the radiograph's unit-square coordinates.
  const [x, y, rx, ry, degrees] = c.zone!
  const angle = (degrees * Math.PI) / 180,
    a = pin[0] - x,
    b = pin[1] - y
  return (
    ((a * Math.cos(angle) + b * Math.sin(angle)) / rx) ** 2 +
      ((b * Math.cos(angle) - a * Math.sin(angle)) / ry) ** 2 <=
    1
  )
}
export function nextCase(review: Review, now: number, except = '', errorsOnly = false) {
  const candidates = shuffle(diseases).filter((c) => !errorsOnly || review[c.id]?.streak === 0)
  const pool = candidates.length > 1 ? candidates.filter((c) => c.id !== except) : candidates
  const byTime = (a: Disease, b: Disease) => review[a.id].due - review[b.id].due
  return (
    pool.filter((c) => review[c.id]?.due <= now).sort(byTime)[0] ??
    pool.find((c) => !review[c.id]) ??
    pool.sort(byTime)[0]
  )
}
