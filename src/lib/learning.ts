import questions from '../data/quiz.json'
import cases from '../data/cases.json'
import checklist from '../data/checklist.json'
export { questions, cases, checklist }
export type Question = (typeof questions)[number]
export type ClinicalCase = (typeof cases)[number]
export type Recall = { due: number; streak: number; trials: number; hits: number }
export type Review = Record<string, Recall>

export function loadStored<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('anato.v1.' + key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
export function saveStored<T>(key: string, value: T) {
  try {
    localStorage.setItem('anato.v1.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function schedule(last: Recall | undefined, correct: boolean, now: number): Recall {
  const streak = correct ? (last?.streak ?? 0) + 1 : 0
  // A study scheduler, not a medical recommendation.
  const minutes = [10, 1440, 4320, 10080, 20160, 43200][Math.min(streak, 5)]
  return {
    streak,
    due: now + minutes * 60000,
    trials: (last?.trials ?? 0) + 1,
    hits: (last?.hits ?? 0) + Number(correct),
  }
}
export function shuffle<T>(items: T[]) {
  const out = items.slice()
  for (let k = items.length - 1; k > 0; k--) {
    const i = Math.floor(Math.random() * (k + 1))
    ;[out[k], out[i]] = [out[i], out[k]]
  }
  return out
}
export function deck(items: Question[], review: Review, now: number, wrongOnly = false) {
  const pending = items
    .filter((q) => review[q.id] && review[q.id].due <= now)
    .sort((a, b) => review[a.id].due - review[b.id].due)
  const newItems = shuffle(items.filter((q) => !review[q.id]))
  const wrong = items
    .filter((q) => review[q.id]?.streak === 0)
    .sort((a, b) => review[a.id].due - review[b.id].due)
  const pool = wrongOnly ? wrong : pending.concat(newItems)
  return (pool.length ? pool : shuffle(items)).slice(0, 10)
}
