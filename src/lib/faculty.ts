import { datasets, primary, presets, structuresFor, updated } from './catalog'
import type { Both, Citation, Dataset, Lang, Structure } from './catalog'
import { cases, checklist, loadStored, questions } from './learning'
import type { ClinicalCase, Question } from './learning'
import { byId, refNumber } from './references'
import type { Axis } from './space'
import imaging from '../data/imaging.json'

export const kinds = {
  structure: { vi: 'Cấu trúc', en: 'Structures' },
  quiz: { vi: 'Trắc nghiệm', en: 'Quiz' },
  case: { vi: 'Ca lâm sàng', en: 'Cases' },
  step: { vi: 'Đọc phim', en: 'Checklist' },
  preset: { vi: 'Cửa sổ CT', en: 'CT windows' },
  note: { vi: 'Kỹ thuật', en: 'Technical notes' },
}
export type Verdict = 'pending' | 'approved' | 'revise'
export const verdicts: Record<Verdict, Both> = {
  pending: { vi: 'Chưa duyệt', en: 'Pending' },
  approved: { vi: 'Đạt', en: 'Pass' },
  revise: { vi: 'Cần sửa', en: 'Revise' },
}
export type Feedback = { status: Verdict; comment: string }
export type NotesByKey = Record<string, Feedback>
export const blank: Feedback = { status: 'pending', comment: '' }
export const maxComment = 2000
export type ReviewEntry = Citation & {
  key: string
  title: Both
  kind: keyof typeof kinds
  dataset: Dataset
  anchor: number
  axis?: Axis
  window?: string
  projection?: number
  compare?: boolean
  item?: Structure
  question?: Question
  lesson?: ClinicalCase
  step?: (typeof checklist)[number]
  preset?: (typeof presets)[number]
  note?: (typeof imaging)[number]
}
type Section = { label: Both; start: number; list: ReviewEntry[] }
export const entries: ReviewEntry[] = []
export const sections: Section[] = []
const region = (id: string) => datasets.find((d) => d.id === id)!
function group(list: ReviewEntry[], dataset?: Dataset) {
  if (!list.length) return
  const heading = kinds[list[0].kind]
  const name = (lang: Lang) => heading[lang] + (dataset ? ' · ' + dataset.name[lang] : '')
  sections.push({ label: { vi: name('vi'), en: name('en') }, start: entries.length, list })
  entries.push(...list)
}
for (const d of datasets)
  group(
    structuresFor(d.id).map((item) => ({
      key: 'structure/' + d.id + '/' + item.id,
      title: item,
      kind: 'structure',
      dataset: d,
      anchor: item.id,
      item,
      referenceId: item.referenceId,
    })),
    d,
  )
for (const d of datasets) {
  const items = structuresFor(d.id)
  group(
    questions
      .filter((q) => q.dataset === d.id)
      .map((question) => {
        const item = items.find((it) => it.id === question.answer)!
        return {
          key: 'quiz/' + question.id,
          title: item,
          kind: 'quiz',
          dataset: d,
          anchor: item.id,
          item,
          question,
          referenceId: question.referenceId,
        }
      }),
    d,
  )
}
group(
  cases.map((lesson) => ({
    key: 'case/' + lesson.id,
    title: lesson.name,
    kind: 'case',
    dataset: region(lesson.dataset),
    anchor: lesson.lesion,
    lesson,
    referenceId: lesson.referenceId,
  })),
)
for (const d of datasets)
  group(
    checklist
      .filter((s) => s.dataset === d.id)
      .map((step) => ({
        key: 'step/' + d.id + '/' + step.id,
        title: step.title,
        kind: 'step',
        dataset: d,
        anchor: step.anchor,
        step,
        referenceId: step.referenceId,
        axis: step.axis as Axis,
        window: step.preset,
        projection: step.projection,
      })),
    d,
  )
group(
  presets.map((preset) => {
    const dataset = ['liver', 'soft'].includes(preset.id) ? region('abdomen') : primary
    return {
      key: 'preset/' + preset.id,
      kind: 'preset',
      title: preset,
      dataset,
      anchor:
        ({ lung: 1, mediastinum: 7, bone: 22, liver: 1 } as Record<string, number>)[preset.id] ??
        dataset.initialLabel,
      window: preset.id,
      preset,
      referenceId: preset.referenceId,
    }
  }),
)
group(
  imaging.map((note) => {
    const dataset = note.id === 'mri' ? region('brain') : primary
    return {
      key: 'note/' + note.id,
      kind: 'note',
      title: note.title,
      dataset,
      anchor: note.id === 'mri' ? 13 : dataset.initialLabel,
      compare: note.id === 'mri',
      projection: note.id === 'drr' ? 0 : undefined,
      note,
      referenceId: note.referenceId,
    }
  }),
)
const allowed = new Map(entries.map((entry) => [entry.key, entry]))
export function entryFromHash(hash: string) {
  if (hash === '#review' || hash === '#review/') return entries[0]
  return hash.startsWith('#review/') ? allowed.get(hash.slice(8)) : undefined
}
export const entryByKey = (key: string) => allowed.get(key)
// A stable order for comparing the online key with a printed checklist.
// The learner quiz shuffles these same choices on each attempt.
export const reviewChoices = (question: Question) => question.choices.slice().sort((a, b) => a - b)
export const facultyPrefix = 'faculty.' + updated.replaceAll('/', '') + '.'
export function readFeedback(key: string): Feedback {
  const value = loadStored<Feedback>(facultyPrefix + key, blank)
  if (
    typeof value.status !== 'string' ||
    !Object.hasOwn(verdicts, value.status) ||
    typeof value.comment !== 'string'
  )
    return blank
  return { status: value.status, comment: value.comment.slice(0, maxComment) }
}
export const readAllFeedback = (): NotesByKey =>
  Object.fromEntries(entries.map(({ key }) => [key, readFeedback(key)]))
export function totals(notes: NotesByKey) {
  const out = { pending: 0, approved: 0, revise: 0 }
  for (const e of entries) out[notes[e.key]?.status ?? 'pending']++
  return out
}
export function nextPending(notes: NotesByKey, after = -1) {
  for (let i = 1; i <= entries.length; i++) {
    const e = entries[(after + i) % entries.length]
    if ((notes[e.key]?.status ?? 'pending') === 'pending') return e
  }
}
export function sourceLinks(e: ReviewEntry) {
  const s = e.item
  return e.referenceId
    .map((id) => {
      const r = byId(id)
      if (id === 'ta2' && s?.ta && s.part && r.parts)
        return '[TA2 phần ' + s.part + ', ID ' + s.ta + '](' + r.parts[s.part - 2] + ')'
      if (id === 'yhn' && s?.page)
        return (
          '[Tr. ' +
          s.page +
          ' in, ' +
          (s.page + 4) +
          ' trên web](' +
          r.url.replace('page1.html', 'page' + (s.page + 4) + '.html') +
          ')'
        )
      return '[' + refNumber(id) + ' · ' + id + '](' + r.url + ')'
    })
    .join(' · ')
}
// A comment is text, never HTML, images or executable Markdown.
function plain(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replace(/([\\`*_{}[\]()#+.!|~-])/g, '\\$1')
    .replace(/[\r\n]+/g, ' ')
}
export function feedbackFile(notes: NotesByKey, url: string, lang: Lang) {
  const t = (vi: string, en: string) => (lang === 'vi' ? vi : en)
  const count = totals(notes)
  const lines = [
    '# AnatoSlice | ' + t('Kết quả rà soát', 'Faculty review'),
    '',
    t('Nội dung ngày ', 'Content dated ') +
      updated +
      ' · ' +
      t('Xuất lúc ', 'Exported ') +
      new Date().toISOString(),
    '',
    (Object.keys(verdicts) as Verdict[]).map((k) => verdicts[k][lang] + ': ' + count[k]).join(' · '),
    '',
    t(
      'Ý kiến cá nhân lưu trên trình duyệt. Không phải chứng nhận sử dụng lâm sàng.',
      'Personal feedback saved in this browser. Not a certification for clinical use.',
    ),
    '',
  ]
  for (const section of sections) {
    lines.push('## ' + section.label[lang], '')
    for (const e of section.list) {
      const n = notes[e.key] ?? blank
      lines.push(
        '- **' +
          verdicts[n.status][lang] +
          '**: [' +
          e.title[lang] +
          '](' +
          url +
          '#review/' +
          e.key +
          ')' +
          (n.comment.trim() ? ' · ' + plain(n.comment.trim()) : ''),
      )
    }
    lines.push('')
  }
  return lines.join('\n')
}
