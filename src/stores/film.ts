import { create } from 'zustand'
import { filmViews, readFilmMarks, type FilmMark, type RayPick } from '../lib/filmStudy'
import { loadStored, saveStored } from '../lib/learning'
import { change, get, type Study } from './study'

type FilmSession = {
  pin?: RayPick
  scope?: string
  marks: FilmMark[]
  saved: boolean
  drawing: boolean
  draft?: FilmMark
}
export const useFilm = create<FilmSession>(() => ({ marks: [], saved: true, drawing: false }))
export const filmQuiz = (s: Study) => s.layout === 'projection' && s.mode === 'quiz'
export function filmScope(s: Study) {
  if (
    s.layout !== 'projection' ||
    s.isLocal ||
    !s.volume?.meta ||
    !filmViews(s.dataset) ||
    s.volume.key !== s.dataset.id ||
    !s.volume.hu
  )
    return
  return [s.dataset.id, s.volume.meta.labels.sha256.slice(0, 12), s.projectionAngle].join('.')
}
export function loadFilmNotes(scope?: string) {
  useFilm.setState({
    scope,
    marks: scope ? readFilmMarks(loadStored('drr.notes.' + scope, [])) : [],
    saved: true,
    drawing: false,
    draft: undefined,
    pin: undefined,
  })
}
export function updateFilmNotes(changes: FilmMark[]) {
  const scope = filmScope(get())
  if (!scope || scope !== useFilm.getState().scope || filmQuiz(get())) return
  const marks = readFilmMarks(changes)
  useFilm.setState({
    marks,
    saved: saveStored('drr.notes.' + scope, marks),
    drawing: false,
    draft: undefined,
  })
}
export function undoFilmNote() {
  updateFilmNotes(useFilm.getState().marks.slice(0, -1))
}
export function clearFilmPick() {
  useFilm.setState({ pin: undefined })
  change({ selected: 0, answered: false, hovered: 0 })
}
/** Enter only from an actual, full-resolution atlas DRR. All other
 * quizzes use the original volume modes and scoring unchanged. */
export function startFilmQuiz() {
  const s = get()
  const views = filmViews(s.dataset)
  if (!filmScope(s) || s.volume?.quality !== 'full' || !views?.some((v) => v.practice.length)) return false
  if (filmQuiz(s)) {
    change({ right: true })
    return true
  }
  const view =
    views.find((v) => v.angle === s.projectionAngle && v.practice.length) ??
    views.find((v) => v.practice.length)!
  useFilm.setState({ pin: undefined, drawing: false, draft: undefined })
  change({
    mode: 'quiz',
    drill: 'locate',
    projectionAngle: view.angle,
    left: false,
    right: true,
    tool: 'select',
    labels: true,
    leaders: false,
    landmarks: false,
    showCross: false,
    showMarker: false,
    selected: 0,
    hovered: 0,
    lock: false,
    answered: false,
    order: [],
    max: '',
    zoom: 1,
    pan: [0, 0],
    quizTarget: undefined,
    quizPin: undefined,
    exam: undefined,
  })
  return true
}
export function resetView() {
  if (!filmQuiz(get())) return get().reset()
  change({ zoom: 1, pan: [0, 0], invert: false, projectionContrast: 1 })
  if (!get().answered) useFilm.setState({ pin: undefined })
}
