import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { readingLists, type Disease } from '../../lib/pathology'
import { loadStored, saveStored } from '../../lib/learning'
import { useStudy, useText } from '../../stores/study'
import { Notes, Sources } from '../SourcesPanel'
import { Button } from '../ui'

export default function ReadingChecklist({ c }: { c: Disease }) {
  const lang = useStudy((s) => s.lang),
    t = useText()
  const set = readingLists.find((x) => x.id === c.checklist)!
  const storage = 'pathology.check.' + c.id
  const [done, check] = useState(() => {
    const value = loadStored<string[]>(storage, [])
    return set.steps.map((s) => s.id).filter((id) => Array.isArray(value) && value.includes(id))
  })
  const [saved, persist] = useState(true)
  const update = (next: string[]) => {
    check(next)
    persist(saveStored(storage, next))
  }
  return (
    <div className="path-checks">
      <div className="line-title">
        <h3>{set[lang]}</h3>
        <Button
          icon={RotateCcw}
          size={14}
          disabled={!done.length}
          label={t('Xóa đánh dấu', 'Clear checks')}
          onClick={() => update([])}
        />
      </div>
      <div className="line-title">
        <progress
          value={done.length}
          max={set.steps.length}
          aria-label={t('Bước hoàn tất', 'Steps completed')}
        />
        <span className="num">
          {done.length}/{set.steps.length}
        </span>
      </div>
      <ol>
        {set.steps.map((step, i) => (
          <li key={step.id}>
            <input
              type="checkbox"
              id={step.id}
              checked={done.includes(step.id)}
              onChange={(e) =>
                update(e.target.checked ? [...done, step.id] : done.filter((id) => id !== step.id))
              }
            />
            <div>
              <label htmlFor={step.id}>
                {i + 1}. {step[lang]}
              </label>
              <Notes ids={step.referenceId} />
            </div>
          </li>
        ))}
      </ol>
      {!saved && (
        <p role="alert">{t('Không thể lưu trên trình duyệt này.', 'Browser storage is unavailable.')}</p>
      )}
      <Sources ids={set.referenceId} />
    </div>
  )
}
