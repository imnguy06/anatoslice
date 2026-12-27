import { datasets, defaultAlpha } from '../lib/catalog'
import { advanceExam, neutralPoint, validExam, quizById, type Drill, type Exam } from '../lib/drills'
import { loadStored, saveStored, schedule, type Question, type Review } from '../lib/learning'
import { labelAt } from '../lib/volume'
import { change, get } from './study'

export const examKey = 'atlas.exam.v1'
export function storedExam() {
  const value = loadStored<Exam | undefined>(examKey, undefined)
  return validExam(value) ? value : undefined
}
export function selectDrill(drill: Drill) {
  const s = get()
  if (s.mode !== 'quiz' || s.isLocal) return
  change({
    drill,
    quizPin: undefined,
    quizTarget: undefined,
    answered: false,
    hovered: 0,
    selected: 0,
    showCross: false,
    showMarker: false,
    tool: 'select',
    lock: false,
    hidden: [],
    labels: true,
    layout: 'pair',
    alpha: defaultAlpha(s.dataset),
    exclude: [],
    max: '',
    order: [],
    leaders: false,
    landmarks: false,
    exam: undefined,
  })
}
export function locateQuestion(q: Question) {
  const s = get(),
    v = s.volume
  if (!v || s.mode !== 'quiz' || s.isLocal || q.dataset !== s.dataset.id || v.key !== q.dataset) return
  const axis = s.dataset.initialAxis ?? 'axial'
  change({
    axis,
    point: neutralPoint(v, q.answer, axis),
    tilt: [0, 0],
    flip: false,
    quarter: 0,
    pan: [0, 0],
    zoom: 1,
    quizTarget: q.answer,
    quizPin: undefined,
    answered: false,
    hovered: 0,
    selected: 0,
    showCross: false,
    showMarker: false,
    layout: 'pair',
    max: '',
    tool: 'select',
    labels: true,
    hidden: [],
    exclude: [],
    alpha: defaultAlpha(s.dataset),
    lock: false,
  })
  s.setPreset(s.dataset.defaultPreset)
}
export function recordAttempt(q: Question, hit: boolean) {
  const review = loadStored<Review>('review', {})
  const entry = schedule(review[q.id], hit, Date.now())
  const saved = saveStored('review', { ...review, [q.id]: entry })
  return { entry, saved }
}
/** Keep quiz state outside the viewer so a case change can unmount the
 * workbench. Only public question IDs, answer IDs and times are persisted. */
export function openExam(e: Exam) {
  const s = get()
  if (!validExam(e) || s.isLocal || s.mode !== 'quiz') return
  const id = e.ended ? e.inspect : e.ids[e.picks.length]
  const q = id && quizById(id)
  const d = q && datasets.find((x) => x.id === q.dataset)
  if (d && d !== s.dataset) s.chooseDataset(d)
  const saved = saveStored(examKey, e)
  change({
    mode: 'quiz',
    drill: 'exam',
    exam: e,
    examSaved: saved,
    right: true,
    left: false,
    layout: 'pair',
    max: '',
    order: [],
    landmarks: false,
    leaders: false,
    quizPin: undefined,
    quizTarget: undefined,
    selected: 0,
    hovered: 0,
    showMarker: false,
    showCross: false,
    answered: !!e.ended && !!e.inspect,
    tool: 'select',
    labels: true,
  })
}
export function gradeExam(id: string, skip = false, now = Date.now()) {
  const s = get(),
    e = s.exam,
    v = s.volume
  if (s.mode !== 'quiz' || s.drill !== 'exam' || !v || !e || e.ended || id !== e.ids[e.picks.length]) return
  if (!skip && now < e.until && (!s.quizPin || v.quality !== 'full' || v.key !== quizById(id)?.dataset))
    return
  const pick = skip || !s.quizPin ? -1 : labelAt(v, s.quizPin)
  const { exam, review } = advanceExam(e, loadStored<Review>('review', {}), now, pick)
  const saved = saveStored('review', review)
  openExam(exam)
  if (!saved) change({ examSaved: false })
}
