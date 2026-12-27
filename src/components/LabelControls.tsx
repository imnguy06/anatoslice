import { Tags, Tag, SlidersHorizontal, Eye, EyeOff, BookOpenCheck } from 'lucide-react'
import { switchMode } from '../stores/modes'
import { Button, Pop } from './ui'
import { useStudy, useText, change } from '../stores/study'
import { categories, type SliceLayer } from '../lib/catalog'

export default function LabelControls() {
  const t = useText(),
    lang = useStudy((s) => s.lang)
  const names = useStudy((s) => s.labels),
    leaders = useStudy((s) => s.leaders)
  const exclude = useStudy((s) => s.exclude),
    layer = useStudy((s) => s.layer),
    opacity = useStudy((s) => s.opacity)
  const items = useStudy((s) => s.items),
    projection = useStudy((s) => s.layout === 'projection')
  const modes: [SliceLayer, string][] = [
    ['outline', t('Chỉ viền', 'Outline')],
    ['fill', t('Tô đầy', 'Fill')],
    ['off', t('Tắt', 'Off')],
  ]
  const toggle = () => {
    const on = !leaders || !names
    change({ leaders: on, labels: true, sliceOnly: on && !projection })
  }
  const show = t('Hiện tên cấu trúc', 'Show names') + ' (L)'
  const explore = useStudy((s) => s.mode === 'explore' && s.ready)
  return (
    <div className="label-controls">
      <Button
        id="leaders"
        label={t('Chú thích trên phim', 'Label the slice')}
        aria-label={t('Chú thích', 'Labels')}
        icon={names && leaders ? Tags : Tag}
        active={names && leaders}
        onClick={toggle}
      >
        <span>{t('Chú thích', 'Labels')}</span>
      </Button>
      <Pop
        id="layers-menu"
        side="end"
        icon={SlidersHorizontal}
        label={t('Lớp phủ và bộ lọc', 'Overlay and filters')}
      >
        <div className="layer-menu">
          <div className="row-between">
            <strong>{t('Lớp phủ', 'Overlay')}</strong>
            <Button
              icon={names ? Eye : EyeOff}
              label={show}
              data-keep
              active={names}
              onClick={() => change({ labels: !names })}
            >
              {t('Tên', 'Names')} · L
            </Button>
          </div>
          <div className="segmented">
            {modes.map(([id, label]) => (
              <Button
                id={'layer-' + id}
                label={label}
                key={id}
                data-keep
                active={id === layer && names}
                onClick={() => change({ layer: id, labels: true })}
              >
                {label}
              </Button>
            ))}
          </div>
          {projection && (
            <p>
              {t(
                'Chỉ tô vùng đang chọn vì các cấu trúc chồng hình.',
                'Only the current selection is coloured on overlapping projections.',
              )}
            </p>
          )}
          <label htmlFor="label-opacity" className="row-between">
            {t('Độ đục nhãn', 'Label opacity')} <span className="num">{Math.round(100 * opacity)}%</span>
          </label>
          <input
            type="range"
            id="label-opacity"
            min="0"
            max="1"
            step=".01"
            disabled={layer === 'off'}
            value={opacity}
            onChange={(e) => change({ opacity: +e.target.value, labels: true })}
          />
          <div className="row-between">
            <strong>{t('Nhóm trên phim', 'On the image')}</strong>
            <Button data-keep label={t('Tất cả', 'All')} onClick={() => change({ exclude: [] })}>
              {t('Tất cả', 'All')}
            </Button>
          </div>
          {Object.entries(categories)
            .filter(([id]) => items.some((s) => s.category === id))
            .map(([id, n]) => (
              <label key={id}>
                <input
                  type="checkbox"
                  id={'category-' + id}
                  checked={!exclude.includes(id)}
                  onChange={() =>
                    change({
                      exclude: exclude.includes(id) ? exclude.filter((x) => x !== id) : exclude.concat(id),
                      hovered: 0,
                    })
                  }
                />
                {n[lang]}
              </label>
            ))}
          {explore && !projection && (
            <Button
              icon={BookOpenCheck}
              id="self-here"
              label={t('Tự đọc lát này', 'Read this slice')}
              onClick={() => switchMode('quiz', 'self')}
            >
              {t('Tự đọc lát này', 'Read this slice')}
            </Button>
          )}
        </div>
      </Pop>
    </div>
  )
}
