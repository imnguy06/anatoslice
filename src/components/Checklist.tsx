import { useState } from 'react'
import { LocateFixed, RotateCcw } from 'lucide-react'
import { useStudy, useText, get, change } from '../stores/study'
import { setLayout } from '../stores/modes'
import { checklist, saveStored, loadStored } from '../lib/learning'
import { Button } from './ui'
import { Notes, Sources } from './SourcesPanel'
import type { Axis } from '../lib/space'
import { byId } from '../lib/references'

export default function Checklist() {
  const lang = useStudy((s) => s.lang),
    ds = useStudy((s) => s.dataset.id),
    t = useText()
  const items = checklist.filter((s) => s.dataset === ds)
  const [done, set] = useState<string[]>(() => loadStored('steps-' + ds, []))
  const update = (next: string[]) => {
    set(next)
    saveStored('steps-' + ds, next)
  }
  const [active, select] = useState(0)
  const full = useStudy((s) => s.volume?.quality === 'full')
  const jump = (n: number) => {
    const s = items[n]
    if (s.projection !== undefined && !full) return
    select(n)
    if (s.projection !== undefined) {
      setLayout('projection')
      change({ projectionAngle: s.projection, projectionOutline: true, showCross: true })
    } else if (get().layout === 'projection') setLayout('pair')
    get().setAxis(s.axis as Axis)
    get().setPreset(s.preset)
    get().focus(s.anchor)
    if (innerWidth <= 960) change({ right: false })
  }
  return (
    <div className="article checklist">
      <div className="row-between">
        {t('Các bước đọc phim', 'Image review steps')}
        <span className="num">
          {done.length}/{items.length}
        </span>
      </div>
      <progress aria-label={t('Số bước đã làm', 'Completed steps')} value={done.length} max={items.length} />
      <p>
        {t(
          'Bài tập rà soát hình ảnh, không phải quy trình chẩn đoán.',
          'An image review exercise, not a diagnostic protocol.',
        )}
        <Notes ids={[...new Set(items.map((step) => step.referenceId[0]))]} />
      </p>
      {items.map((step, i) => (
        <section key={step.id} data-step={step.id} className={'step' + (active === i ? ' current' : '')}>
          <header>
            <input
              type="checkbox"
              checked={done.includes(step.id)}
              aria-label={step.title[lang]}
              onChange={(e) =>
                update(e.target.checked ? done.concat(step.id) : done.filter((x) => x !== step.id))
              }
            />
            <button
              disabled={!full && step.projection !== undefined}
              onClick={() => jump(i)}
              aria-expanded={active === i}
            >
              {i + 1}. {step.title[lang]}
              {step.projection !== undefined && <span className="step-angle"> · DRR {step.projection}°</span>}
            </button>
          </header>
          {active === i && (
            <>
              <p>
                {step.instruction[lang]}
                <Notes ids={step.referenceId} />
              </p>
              <span className="section-ref">
                {byId(step.referenceId[0]).publisher} · {step.section}
              </span>
              <Button icon={LocateFixed} label={t('Đến mốc', 'Locate landmark')} onClick={() => jump(i)}>
                {t('Đến mốc', 'Locate landmark')}
              </Button>
              <Sources ids={step.referenceId} />
            </>
          )}
        </section>
      ))}
      <Button label={t('Làm lại', 'Start again')} onClick={() => update([])} icon={RotateCcw}>
        {t('Làm lại', 'Start again')}
      </Button>
    </div>
  )
}
