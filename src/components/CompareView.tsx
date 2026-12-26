import { presets } from '../lib/catalog'
import { activeVolume, useStudy, get, change, useText } from '../stores/study'
import { Button, Pop } from './ui'
import { Notes } from './SourcesPanel'

/** Compare the same CT twice or two volumes verified on a shared physical grid. */
export default function CompareView({ second }: { second: boolean }) {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    id = useStudy((s) => (second ? s.second.presetId : s.presetId))
  const label = t('Cửa sổ ', 'Window ') + (second ? 'B' : 'A')
  const value = presets.find((p) => p.id === id)?.[lang] ?? t('Tùy chỉnh', 'Custom')
  const vol = useStudy((s) => activeVolume(s, second))
  const linked = useStudy((s) => !!s.volume?.partner)
  const local = useStudy((s) => s.isLocal)
  return (
    <Pop
      label={label}
      text={
        <span>
          {second ? 'B' : 'A'} · {linked ? 'W/L' : value}
        </span>
      }
      side="end"
      id={second ? 'window-b' : 'window-a'}
    >
      <p className="menu-note">
        {linked
          ? t(
              'Hai chuỗi chung mặt cắt. Kéo chuột phải để chỉnh W/L riêng từng khung.',
              'Same plane across series. Right-drag to adjust each W/L independently.',
            )
          : t(
              'Cùng ảnh CT và mặt cắt. Chỉnh W/L riêng từng khung.',
              'Same CT and plane. Set W/L separately for each pane.',
            )}
      </p>
      {linked && vol?.window && (
        <Button
          label={t('Khôi phục W/L', 'Reset W/L')}
          onClick={() => change(second ? { second: vol.window! } : vol.window!)}
        >
          {t('Khôi phục W/L', 'Reset W/L')} · {vol.modality}
        </Button>
      )}
      {linked && !local && <Notes ids={get().dataset.referenceId} />}
      {vol?.hu &&
        presets.map((p) => (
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
