import cells from '../data/structures.json'
import list from '../data/presets.json'
import type { Angles, Axis, Grid, V } from './space'

export type Lang = 'vi' | 'en'
export type Both = { vi: string; en: string }
export type Text = (vi: string, en: string) => string
export type Citation = { referenceId: string[] }
export type SliceLayer = 'outline' | 'fill' | 'off'
export type Target = Citation & Both & { id: string; anchor: number; point: V }
export type StandardPlane = Target & { axis: Axis; tilt: Angles; preset: string; approximate?: boolean }
export type Landmark = Target & { ta: number; between?: [number, V][] }
export const categories: Record<string, Both> = {
  bone: { vi: 'Xương', en: 'Bones' },
  vessel: { vi: 'Mạch máu', en: 'Vessels' },
  solid: { vi: 'Cơ quan đặc', en: 'Solid organs' },
  neural: { vi: 'Thần kinh', en: 'Neural' },
  msk: { vi: 'Cơ và khớp', en: 'Muscle and joint' },
  other: { vi: 'Khác', en: 'Other' },
}
export type Structure = Both &
  Citation & {
    dataset: string
    id: number
    latin: string
    ta?: number
    part?: number
    page?: number
    group: string
    color: string
    description: Both
    clinical: Both
    labelId?: number
    category?: string
    referenceIds?: string[]
    hierarchy?: { system: string; organ: Both & { id: string }; part: Both }
    modalities?: string[]
    verification?: string
    origin?: {
      sourceId: string
      tool: string
      license: string
      method: string
      mask: string[]
      coverage?: string
    }
  }
export type FileInfo = { url: string; sha256: string; bytes: number; rawBytes?: number; rawSha256?: string }
export type Sequence = {
  preview: FileInfo
  image: FileInfo
  signalScale: number
  width: number
  level: number
}
export type Manifest = Grid & {
  id: string
  study: string
  convention: 'RAS'
  preview?: FileInfo
  ct?: FileInfo
  sequences?: Record<string, Sequence>
  illustration?: boolean
  labels: FileInfo
  model: FileInfo
  objects: Array<{ id: number; point: V; bbox: Array<[number, number]>; voxels: number; sources: string[] }>
}
export type Group = Both & { id: string; opacity: number }
export type Dataset = Citation & {
  id: string
  name: Both
  modality: string
  manifest: string
  initialPoint: V
  initialLabel: number
  initialAxis?: Axis
  planes?: StandardPlane[]
  landmarks?: Landmark[]
  transferred?: string[]
  radiograph?: string
  visualSamples?: number[]
  defaultPreset: string
  groups?: Group[]
  items?: Structure[]
}
const configs = import.meta.glob<Dataset>('../data/datasets/*.json', { eager: true, import: 'default' })
export const datasets = Object.values(configs).sort(
  (a, b) => Number(b.id === 'thorax') - Number(a.id === 'thorax') || a.id.localeCompare(b.id),
)
export const primary = datasets.find((d) => d.id === 'thorax') ?? datasets[0]
export const allStructures: Structure[] = [...cells, ...datasets.flatMap((d) => d.items ?? [])]
export const structuresFor = (id: string) => allStructures.filter((s) => s.dataset === id)
export const defaultGroups: Group[] = [
  { id: 'resp', vi: 'Hô hấp', en: 'Respiratory', opacity: 1 },
  { id: 'cardiac', vi: 'Tim mạch', en: 'Cardiovascular', opacity: 1 },
  { id: 'bone', vi: 'Xương và sụn', en: 'Bones and cartilage', opacity: 0.32 },
  { id: 'digest', vi: 'Tiêu hóa', en: 'Digestive', opacity: 1 },
  { id: 'nerve', vi: 'Thần kinh', en: 'Nervous', opacity: 1 },
]
export const getGroups = (d: Dataset) => d.groups ?? defaultGroups
export const defaultAlpha = (d: Dataset): Record<string, number> =>
  Object.fromEntries(getGroups(d).map((g) => [g.id, g.opacity]))
export const presets = list
export function preset(id: string) {
  const found = list.find((p) => p.id === id)
  if (!found) throw Error('Unknown CT preset: ' + id)
  return found
}
export const updated = '27/12/2026'
export const base = import.meta.env.BASE_URL
export const asset = (path: string) => base + path.replace(/^\/+/, '')
export function fold(s: string) {
  return s
    .normalize('NFD')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}
export const axNames = {
  axial: { vi: 'Ngang', en: 'Axial' },
  coronal: { vi: 'Trán', en: 'Coronal' },
  sagittal: { vi: 'Dọc', en: 'Sagittal' },
}
export const disclaimer: Both = {
  vi: 'Mô hình minh họa, vị trí xấp xỉ, chỉ dùng cho học tập, không dùng chẩn đoán.',
  en: 'Illustrative model. Positions are approximate. For learning only, not for diagnosis.',
}
