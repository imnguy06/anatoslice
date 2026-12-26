import { useState } from 'react'
import {
  Search,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  PanelLeftClose,
  X,
  Check,
  Minus,
  SlidersHorizontal,
} from 'lucide-react'
import { get, change, useStudy, useText, shownames } from '../stores/study'
import { getGroups, fold } from '../lib/catalog'
import { Button, Pop } from './ui'

export default function StructureTree() {
  const t = useText(),
    items = useStudy((s) => s.items),
    dataset = useStudy((s) => s.dataset)
  const lang = useStudy((s) => s.lang),
    selected = useStudy((s) => s.selected)
  const hidden = useStudy((s) => s.hidden),
    alpha = useStudy((s) => s.alpha),
    names = useStudy(shownames)
  const [filter, setFilter] = useState('')
  const [closed, collapse] = useState<string[]>(() =>
    getGroups(dataset)
      .slice(2)
      .map((g) => g.id)
      .filter((id) => id !== items.find((i) => i.id === selected)?.group),
  )
  const q = names ? fold(filter) : ''
  const results = items.filter((i) => !q || [i.vi, i.en, i.latin].some((name) => fold(name).includes(q)))
  const toggle = (ids: number[]) => {
    const others = hidden.filter((h) => !ids.includes(h))
    change({ hidden: ids.some((id) => hidden.includes(id)) ? others : others.concat(ids), hovered: 0 })
  }
  const focus = (id: number) => {
    get().focus(id)
    document.getElementById('search')?.blur()
    if (matchMedia('(max-width: 960px)').matches) change({ left: false })
  }
  return (
    <aside className="rail tree">
      <header className="rail-h">
        <h2>{t('Cấu trúc', 'Structures')}</h2>
        <span className="small-count">{items.length}</span>
        <Button
          className="ml-auto"
          label={t('Thu gọn cấu trúc', 'Collapse structures')}
          icon={PanelLeftClose}
          size={16}
          onClick={() => change({ left: false })}
        />
      </header>
      <div className="searchbox">
        <Search size={16} />
        <input
          type="search"
          disabled={!names}
          aria-label={t('Tìm cấu trúc', 'Find a structure')}
          value={names ? filter : ''}
          id="search"
          placeholder={t('Tìm cấu trúc', 'Search')}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results[0]) focus(results[0].id)
            if (e.key === 'Escape') setFilter('')
          }}
        />
        {q ? (
          <Button label={t('Xóa', 'Clear')} icon={X} size={14} onClick={() => setFilter('')} />
        ) : (
          <kbd>Ctrl K</kbd>
        )}
      </div>
      <div className="treescroll">
        {!results.length && (
          <p className="empty">
            {t(
              'Không có cấu trúc phù hợp. Thử tên Anh hoặc Latin.',
              'No match. Try an English or Latin name.',
            )}
          </p>
        )}
        {getGroups(dataset).map((g) => {
          const all = items.filter((s) => s.group === g.id),
            rows = results.filter((s) => s.group === g.id)
          const shown = all.filter((s) => !hidden.includes(s.id)).length
          const open = q || !closed.includes(g.id)
          const groupName = names ? g[lang] : t('Nhóm ', 'Group ') + (getGroups(dataset).indexOf(g) + 1)
          if (!rows.length) return null
          return (
            <section key={g.id} className="tree-section">
              <header>
                <button
                  className="group-toggle"
                  aria-expanded={!!open}
                  onClick={() => collapse(open ? closed.concat(g.id) : closed.filter((x) => x !== g.id))}
                >
                  {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  {groupName}
                  <span>{all.length}</span>
                </button>
                <Pop icon={SlidersHorizontal} label={t('Độ đục: ', 'Opacity: ') + groupName} side="end">
                  <div className="opacity">
                    <div>
                      {groupName} <span>{Math.round(alpha[g.id] * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      aria-label={groupName}
                      value={alpha[g.id]}
                      min="0"
                      max="1"
                      step=".01"
                      onChange={(e) => change({ alpha: { ...get().alpha, [g.id]: +e.target.value } })}
                    />
                  </div>
                </Pop>
                <button
                  role="checkbox"
                  aria-checked={shown === all.length ? true : shown ? 'mixed' : false}
                  className="check"
                  title={t('Hiện / ẩn ', 'Show / hide ') + groupName}
                  aria-label={groupName}
                  onClick={() => toggle(all.map((x) => x.id))}
                >
                  <span>
                    {shown > 0 && (shown === all.length ? <Check size={12} /> : <Minus size={11} />)}
                  </span>
                </button>
              </header>
              {open &&
                rows.map((s) => {
                  const on = !hidden.includes(s.id)
                  const name = names ? s[lang] : '#' + s.id
                  return (
                    <div
                      key={s.id}
                      className={'tree-row' + (s.id === selected ? ' chosen' : '') + (!on ? ' muted' : '')}
                      data-item={s.id}
                      onPointerEnter={() => {
                        if (on) change({ hovered: s.id })
                      }}
                      onPointerLeave={() => change({ hovered: 0 })}
                    >
                      <button
                        title={name}
                        className="tree-label"
                        aria-pressed={s.id === selected}
                        onClick={() => focus(s.id)}
                      >
                        <span className="dot" style={{ background: s.color }} />
                        <span>{name}</span>
                      </button>
                      <Button
                        label={(on ? t('Ẩn ', 'Hide ') : t('Hiện ', 'Show ')) + name}
                        icon={on ? Eye : EyeOff}
                        size={15}
                        onClick={() => toggle([s.id])}
                      />
                    </div>
                  )
                })}
            </section>
          )
        })}
      </div>
      <div className="rail-foot">
        <Button
          icon={hidden.length ? Eye : EyeOff}
          size={16}
          label={hidden.length ? t('Hiện tất cả', 'Show all') : t('Ẩn tất cả', 'Hide all')}
          onClick={() => toggle(items.map((x) => x.id))}
        >
          {hidden.length ? t('Hiện tất cả', 'Show all') : t('Ẩn tất cả', 'Hide all')}
        </Button>
        <span className="num">
          {items.length - hidden.length}/{items.length}
        </span>
      </div>
    </aside>
  )
}
