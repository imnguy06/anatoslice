import { presets } from '../lib/catalog'
import { useStudy, get, change, useText } from '../stores/study'
import { Button, Pop } from './ui'
import { Notes } from './SourcesPanel'

/** Both panes share a physical plane and volume. Only window and level
 * differ. This is not a matched MR examination or a synthetic modality. */
export default function CompareView({ second }: { second: boolean }) {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    id = useStudy((s) => (second ? s.second.presetId : s.presetId))
  const label = t('Cửa sổ ', 'Window ') + (second ? 'B' : 'A')
  const value = presets.find((p) => p.id === id)?.[lang] ?? t('Tùy chỉnh', 'Custom')
  return (
    <Pop
      label={label}
      text={
        <span>
          {second ? 'B' : 'A'} · {value}
        </span>
      }
      side="end"
      id={second ? 'window-b' : 'window-a'}
    >
      <p className="menu-note">
        {t(
          'Cùng ảnh CT và mặt cắt. Chỉnh W/L riêng từng khung.',
          'Same CT and plane. Set W/L separately for each pane.',
        )}
      </p>
      {presets.map((p) => (
        <div key={p.id} className="preset">
          <Button
            label={p[lang]}
            active={p.id === id}
            onClick={() => {
              if (second) change({ second: { ww: p.width, wl: p.level, presetId: p.id } })
              else get().setPreset(p.id)
            }}
          >
            {p[lang]}{' '}
            <span className="num">
              {p.width}/{p.level}
            </span>
          </Button>
          <Notes ids={p.referenceId} />
        </div>
      ))}
    </Pop>
  )
}
