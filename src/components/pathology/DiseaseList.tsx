import { useEffect, useRef } from 'react'
import { Check, Clock3, PanelLeftClose, Search, X } from 'lucide-react'
import { useStudy, change, useText } from '../../stores/study'
import { beginReading, openDisease } from '../../stores/pathology'
import { fold } from '../../lib/catalog'
import { diseases, systems, levels, modalities } from '../../lib/pathology'
import { Button } from '../ui'

export default function DiseaseList() {
  const lang = useStudy((s) => s.lang),
    t = useText(),
    active = useStudy((s) => s.caseId)
  const left = useStudy((s) => s.left),
    review = useStudy((s) => s.readProgress)
  const current = useRef<HTMLButtonElement>(null)
  const filters = useStudy((s) => s.pathFilters)
  const update = (patch: Partial<typeof filters>) => change({ pathFilters: { ...filters, ...patch } })
  const { q, modality, level } = filters,
    query = fold(q)
  const results = diseases.filter(
    (c) =>
      (!modality || modality === c.modality) &&
      (!level || level === c.difficulty) &&
      (!query ||
        fold(
          [
            ...Object.values(c.name),
            ...Object.values(c.region),
            ...Object.values(systems[c.system]),
            c.modality,
            c.study,
          ].join(' '),
        ).includes(query)),
  )
  const wrong = diseases.filter((c) => review[c.id]?.streak === 0)
  const due = diseases.filter((c) => review[c.id]?.due <= Date.now())
  useEffect(() => {
    if (left) current.current?.scrollIntoView({ block: 'nearest' })
  }, [left, active])
  if (!left) return null
  return (
    <aside className="rail tree disease-list" aria-label={t('Mục lục bệnh', 'Disease index')}>
      <header className="rail-h">
        <h2>{t('Danh mục bệnh', 'Disease index')}</h2>
        <span className="small-count">
          {results.length}/{diseases.length}
        </span>
        <Button
          className="ml-auto"
          icon={PanelLeftClose}
          label={t('Ẩn danh mục', 'Hide index')}
          onClick={() => change({ left: false })}
        />
      </header>
      <div className="searchbox">
        <Search size={16} />
        <input
          type="search"
          autoComplete="off"
          id="search"
          placeholder={t('Tìm bệnh hoặc vùng…', 'Disease or region…')}
          aria-label={t('Tìm bệnh', 'Search cases')}
          value={q}
          onChange={(e) => update({ q: e.target.value })}
        />
        {q ? (
          <Button
            label={t('Xóa tìm kiếm', 'Clear search')}
            icon={X}
            size={14}
            onClick={() => update({ q: '' })}
          />
        ) : (
          <kbd>Ctrl K</kbd>
        )}
      </div>
      <div className="case-filters">
        <select
          aria-label={t('Kỹ thuật', 'Modality')}
          value={modality}
          onChange={(e) => update({ modality: e.target.value })}
        >
          <option value="">{t('Kỹ thuật', 'Modality')}</option>
          {Object.entries(modalities).map(([id, name]) => (
            <option value={id} key={id}>
              {name[lang]}
            </option>
          ))}
        </select>
        <select
          aria-label={t('Độ khó', 'Difficulty')}
          value={level}
          onChange={(e) => update({ level: e.target.value })}
        >
          <option value="">{t('Độ khó', 'Difficulty')}</option>
          {Object.entries(levels).map(([id, name]) => (
            <option value={id} key={id}>
              {name[lang]}
            </option>
          ))}
        </select>
      </div>
      <div className="treescroll">
        {Object.entries(systems).map(([id, name]) => {
          const group = results.filter((c) => c.system === id)
          if (!group.length) return null
          return (
            <section key={id} className="disease-group">
              <h3>
                {name[lang]} <span>{group.length}</span>
              </h3>
              {group.map((c) => (
                <button
                  key={c.id}
                  ref={active === c.id ? current : undefined}
                  className="disease-row"
                  data-case={c.id}
                  aria-current={active === c.id ? 'true' : undefined}
                  onClick={() => {
                    if (c.id !== active) void openDisease(c.id)
                    else if (innerWidth <= 1150) change({ left: false })
                  }}
                >
                  <span>{c.name[lang]}</span>
                  <small>
                    {modalities[c.modality][lang]} · {levels[c.difficulty][lang]}
                    {review[c.id] &&
                      (review[c.id].streak > 0 ? (
                        <Check size={13} aria-label={t('Đã trả lời đúng', 'Answered correctly')} />
                      ) : (
                        <Clock3 size={13} aria-label={t('Cần ôn', 'Review')} />
                      ))}
                  </small>
                </button>
              ))}
            </section>
          )
        })}
        {!results.length && (
          <div className="case-empty">
            <p>{t('Không có ca phù hợp.', 'No matching cases.')}</p>
            <Button
              label={t('Xóa bộ lọc', 'Clear filters')}
              onClick={() => update({ q: '', level: '', modality: '' })}
            >
              {t('Xóa bộ lọc', 'Clear filters')}
            </Button>
          </div>
        )}
      </div>
      {!!(wrong.length || due.length) && (
        <div className="case-queue">
          {!!due.length && (
            <Button
              id="path-due"
              label={t('Đến hạn ôn', 'Due for review')}
              icon={Clock3}
              onClick={() => beginReading(false, true)}
            >
              {t('Đến hạn ôn', 'Due now')} · {due.length}
            </Button>
          )}
          {!!wrong.length && (
            <Button
              id="path-wrong"
              label={t('Ôn lại ca sai', 'Review misses')}
              onClick={() => beginReading(true)}
            >
              {t('Ôn lại ca sai', 'Review misses')} · {wrong.length}
            </Button>
          )}
        </div>
      )}
    </aside>
  )
}
