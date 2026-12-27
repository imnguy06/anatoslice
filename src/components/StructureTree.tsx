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
import { filmView } from '../lib/filmStudy'
import { focusAnchor, useSection } from '../stores/section'
import { Button, Pop } from './ui'

export default function StructureTree() {
  const t = useText(),
    allItems = useStudy((s) => s.items),
    dataset = useStudy((s) => s.dataset)
  const angle = useStudy((s) => (s.layout === 'projection' ? s.projectionAngle : undefined))
  const view = angle == null ? undefined : filmView(dataset, angle)
  const items = view ? allItems.filter((item) => view.labels.includes(item.id)) : allItems
  const lang = useStudy((s) => s.lang),
    selected = useStudy((s) => s.selected)
  const hidden = useStudy((s) => s.hidden),
    alpha = useStudy((s) => s.alpha),
    names = useStudy(shownames)
  const [filter, setFilter] = useState('')
  const { m, anchors } = useSection()
  const sliceOnly = useStudy((s) => s.sliceOnly)
  const [folded, setFolded] = useState<string[]>([])
  const [closed, collapse] = useState<string[]>(() =>
    getGroups(dataset)
      .slice(2)
      .map((g) => g.id)
      .filter((id) => id !== items.find((i) => i.id === selected)?.group),
  )
  const q = names ? fold(filter) : ''
  const local = !!m && sliceOnly && !q
  const results = items.filter((i) =>
    local
      ? anchors.some((a) => a.id === i.id)
      : !q || [i.vi, i.en, i.latin, i.hierarchy?.organ[lang] ?? ''].some((name) => fold(name).includes(q)),
  )
  const toggle = (ids: number[]) => {
    const others = hidden.filter((h) => !ids.includes(h))
    change({ hidden: ids.some((id) => hidden.includes(id)) ? others : others.concat(ids), hovered: 0 })
  }
  const focus = (id: number) => {
    const a = local && anchors.find((a) => a.id === id)
    if (a) focusAnchor(a)
    else get().focus(id)
    document.getElementById('search')?.blur()
    if (matchMedia('(max-width: 960px)').matches) change({ left: false })
  }
  return (
    <aside className="rail tree">
      <header className="rail-h">
        <h2>{view ? t('Mốc trên hình chiếu', 'Projected landmarks') : t('Cấu trúc', 'Structures')}</h2>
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
      {m && (
        <div className="tree-switch">
          <button
            aria-pressed={!local}
            onClick={() => {
              setFilter('')
              change({ sliceOnly: false })
            }}
          >
            {t('Tất cả', 'All')} <span>{items.length}</span>
          </button>
          <button
            id="slice-list"
            title={t('Cấu trúc trong lát này', 'Structures on this slice')}
            aria-pressed={local}
            onClick={() => {
              setFilter('')
              change({ sliceOnly: true })
            }}
          >
            {t('Trong lát này', 'On this slice')} <span>{anchors.length}</span>
          </button>
        </div>
      )}
      <div className="treescroll" data-in-slice={m ? anchors.map((a) => a.id).join(',') : undefined}>
        {local && (
          <h3 className="slice-heading">{t('Cấu trúc trong lát này', 'Structures on this slice')}</h3>
        )}
        {!results.length && (
          <p className="empty">
            {view && !items.length
              ? t('Chỉ có mốc ở tư thế thẳng và nghiêng 90°.', 'Landmarks are available at 0° and 90° only.')
              : local
                ? t(
                    'Lát này không có nhãn đang bật. Hãy đổi lát hoặc kiểm tra bộ lọc.',
                    'No enabled label on this slice. Scroll or check filters.',
                  )
                : t(
                    'Không có cấu trúc phù hợp. Thử tên Anh hoặc Latin.',
                    'No match. Try an English or Latin name.',
                  )}
          </p>
        )}
        {getGroups(dataset).map((g) => {
          const rows = results.filter((s) => s.group === g.id)
          const all = local ? rows : items.filter((s) => s.group === g.id)
          const shown = all.filter((s) => !hidden.includes(s.id)).length
          const key = (local ? 'slice:' : '') + g.id
          const open = q || !closed.includes(key)
          const groupName = names ? g[lang] : t('Nhóm ', 'Group ') + (getGroups(dataset).indexOf(g) + 1)
          if (!rows.length) return null
          return (
            <section key={g.id} className="tree-section">
              <header>
                <button
                  className="group-toggle"
                  aria-expanded={!!open}
                  onClick={() => collapse(open ? closed.concat(key) : closed.filter((x) => x !== key))}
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
                [...new Set(rows.map((s) => s.hierarchy?.organ.id ?? g.id))].map((org) => {
                  const branch = rows.filter((s) => (s.hierarchy?.organ.id ?? g.id) === org)
                  const word = branch[0].hierarchy?.organ[lang] ?? groupName
                  const label = key + ':' + org
                  const has = branch.length > 1 && word !== groupName && names && !local && !q
                  const count = branch.filter((s) => !hidden.includes(s.id)).length
                  const expand = !has || !folded.includes(label)
                  return (
                    <div key={org} className={has ? 'branch' : ''}>
                      {has && (
                        <div className="branch-row">
                          <button
                            onClick={() =>
                              setFolded(expand ? folded.concat(label) : folded.filter((s) => s !== label))
                            }
                            aria-expanded={expand}
                          >
                            {expand ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                            {word}
                          </button>
                          <button
                            role="checkbox"
                            aria-checked={!count ? false : count === branch.length ? true : 'mixed'}
                            aria-label={word}
                            className="check"
                            onClick={() => toggle(branch.map((s) => s.id))}
                          >
                            <span>
                              {count > 0 &&
                                (count === branch.length ? <Check size={12} /> : <Minus size={11} />)}
                            </span>
                          </button>
                        </div>
                      )}
                      {expand &&
                        branch.map((s) => {
                          const on = !hidden.includes(s.id)
                          const name = names ? s[lang] : '#' + s.id
                          return (
                            <div
                              key={s.id}
                              className={
                                'tree-row' + (s.id === selected ? ' chosen' : '') + (!on ? ' muted' : '')
                              }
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
                                role="checkbox"
                                aria-checked={on}
                                icon={on ? Eye : EyeOff}
                                size={15}
                                onClick={() => toggle([s.id])}
                              />
                            </div>
                          )
                        })}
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
