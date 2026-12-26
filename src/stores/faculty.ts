import {
  entryByKey,
  entryFromHash,
  entries,
  readFeedback,
  readAllFeedback,
  facultyPrefix,
  maxComment,
  nextPending,
} from '../lib/faculty'
import type { Feedback, ReviewEntry } from '../lib/faculty'
import { saveStored } from '../lib/learning'
import { change, get, useStudy } from './study'
import { setLayout, startCase, switchMode } from './modes'

export function writeFeedback(patch: Partial<Feedback>) {
  const { reviewKey: key, facultyNotes, isLocal, unsavedReviews } = get()
  if (isLocal || !facultyNotes || !entryByKey(key)) return
  const value = { ...facultyNotes[key], ...patch }
  value.comment = value.comment.slice(0, maxComment)
  const unsaved = unsavedReviews.filter((k) => k !== key)
  if (!saveStored(facultyPrefix + key, value)) unsaved.push(key)
  change({ facultyNotes: { ...facultyNotes, [key]: value }, unsavedReviews: unsaved })
}

export function visitReview(target?: ReviewEntry) {
  const s = get()
  if (s.isLocal) return
  const notes = s.facultyNotes ?? readAllFeedback()
  const entry = target ?? entryByKey(s.reviewKey) ?? nextPending(notes) ?? entries[0]
  if (s.mode !== 'explore') switchMode('explore')
  if (s.dataset !== entry.dataset) get().chooseDataset(entry.dataset)
  change({
    reviewKey: entry.key,
    reviewPending: true,
    facultyNotes: notes,
    labels: true,
    modal: 'none',
    pending: undefined,
    right: true,
    left: false,
    max: '',
    order: [],
  })
  // Changing items does not add hundreds of history entries. The fragment
  // never holds comments, learner scores, private file names or patient data.
  if (location.hash !== '#review/' + entry.key) history.replaceState(null, '', '#review/' + entry.key)
}

export function leaveReview() {
  if (get().mode !== 'explore') switchMode('explore')
  change({
    reviewKey: '',
    reviewPending: false,
    right: innerWidth > 960,
    left: innerWidth > 1150,
    modal: 'none',
  })
}

// The case workflow uses the normal reference CT and masked lesion. Faculty
// can reveal the anchor directly without recording an answer for a learner.
export async function openReviewCase(id: string) {
  await startCase(id)
  const s = get()
  const entry = entryByKey(s.reviewKey)
  if (!s.caseReady || s.caseId !== id || entry?.lesson?.id !== id) return
  change({ answered: true, hidden: [], selected: entry.anchor })
  s.focus(entry.anchor)
}

export function placeReviewAnchor() {
  const s = get()
  const e = entryByKey(s.reviewKey)
  if (!e || s.isLocal || s.dataset !== e.dataset || !s.ready || s.volume?.quality !== 'full') return
  change({ reviewPending: false, labels: true, left: false, hovered: 0 })
  if (e.lesson && (!s.caseReady || s.caseId !== e.lesson.id)) {
    change({ mode: 'cases' })
    void openReviewCase(e.lesson.id)
    return
  }
  s.reset()
  s.setAxis(e.axis ?? 'axial')
  if (e.window) s.setPreset(e.window)
  setLayout(e.projection !== undefined ? 'projection' : e.compare ? 'compare' : 'pair')
  if (e.projection !== undefined) change({ projectionAngle: e.projection, projectionOutline: true })
  if (e.lesson) change({ answered: true, hidden: [] })
  s.focus(e.anchor)
}

export function connectReviewLinks() {
  const resetHash = () => {
    if (location.hash.startsWith('#review'))
      history.replaceState(null, '', location.pathname + location.search)
  }
  const route = () => {
    const match = entryFromHash(location.hash)
    if (match && !get().isLocal) visitReview(match)
    else {
      if (get().reviewKey) leaveReview()
      resetHash()
    }
  }
  // Multiple links in a worksheet can be open at the same time. Synchronize
  // one decision per key rather than letting an older tab replace the ledger.
  const sync = (event: StorageEvent) => {
    const { facultyNotes, unsavedReviews } = get()
    if (!facultyNotes) return
    if (event.key === null) {
      const fresh = readAllFeedback()
      for (const key of unsavedReviews) fresh[key] = facultyNotes[key]
      change({ facultyNotes: fresh })
      return
    }
    const prefix = 'anato.v1.' + facultyPrefix
    if (!event.key.startsWith(prefix)) return
    const key = event.key.slice(prefix.length)
    if (entryByKey(key) && !unsavedReviews.includes(key))
      change({ facultyNotes: { ...facultyNotes, [key]: readFeedback(key) } })
  }
  const off = useStudy.subscribe((s, prev) => {
    if (!s.reviewKey && prev.reviewKey) resetHash()
  })
  window.addEventListener('storage', sync)
  window.addEventListener('hashchange', route)
  route()
  return () => {
    off()
    window.removeEventListener('storage', sync)
    window.removeEventListener('hashchange', route)
  }
}
