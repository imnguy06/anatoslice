import { ChevronUp, ExternalLink } from 'lucide-react'
import { credit, disease, type Credit, volumeCredit } from '../../lib/pathology'
import type { Volume } from '../../lib/volume'
import { useStudy, useText, isBlind, shownames } from '../../stores/study'
import { byId } from '../../lib/references'

export function CreditDetails({ entry: x }: { entry: Credit }) {
  const lang = useStudy((s) => s.lang),
    t = useText()
  const r = byId(x.sourceId),
    original = x.additionalSource ? byId(x.additionalSource) : undefined
  const ext = { target: '_blank', rel: 'noreferrer' } as const
  return (
    <>
      <p>
        <b>{x.study}</b> · {x.author}
      </p>
      <p>
        <a {...ext} href={x.source}>
          {r.publisher} <ExternalLink size={11} />
        </a>{' '}
        · {t('Truy cập', 'Accessed')} {x.accessed}
      </p>
      {original && (
        <p>
          {x.id === 'thorax' ? t('Nhãn tim', 'Cardiac masks') : t('Phim gốc', 'Original scan')}:{' '}
          {original.author} ·{' '}
          <a {...ext} href={original.url}>
            {original.publisher}
          </a>{' '}
          ·{' '}
          <a {...ext} href={original.licenseUrl}>
            {original.license}
          </a>
        </p>
      )}
      <p>{x.changes[lang]}</p>
      <p>
        {t('Nguồn và bản phái sinh', 'Source and adaptation')}:{' '}
        <a href={x.licenseUrl} {...ext}>
          {x.derivativeLicense}
        </a>
      </p>
    </>
  )
}

export default function ImageCredit({ name, v }: { name: string; v: Volume }) {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    blind = useStudy(isBlind)
  const active = useStudy((s) => (s.mode === 'pathology' ? disease(s.caseId) : undefined))
  const transferred = useStudy(
    (s) =>
      !s.isLocal &&
      (s.mode === 'explore' || s.mode === 'check') &&
      s.projectLabels &&
      shownames(s) &&
      s.dataset.transferred?.includes(v.window?.presetId ?? ''),
  )
  const ref = name === 'reference'
  const image = active && ref ? credit(active.control) : volumeCredit(v, name === '3d')
  const mask = transferred && name !== '3d' ? volumeCredit(v, true) : undefined
  if (!image || v.key === 'local') return null
  const author = image.author.split('; ')[0] + (image.author.includes('; ') ? t(' và cs.', ' et al.') : '')
  const short = author.startsWith('Staff at') ? 'UC San Diego Health' : author
  const summary = short + ' · ' + image.study + ' · ' + image.license
  if (blind && !ref)
    return (
      <div className="image-credit concealed">
        <span>
          {short} · {image.license}
        </span>
        <span>{t('Chi tiết sau khi nộp', 'Details after scoring')}</span>
      </div>
    )
  return (
    <details className="image-credit" key={image.id}>
      <summary title={t('Tác giả, mã ca, giấy phép và chỉnh sửa', 'Attribution, ID, license and edits')}>
        <span>{summary}</span>
        <span className="credit-date">{image.accessed}</span>
        <ChevronUp size={14} />
      </summary>
      <div className="credit-content">
        <CreditDetails entry={image} />
        {mask && mask.id !== image.id && (
          <div data-projected-credit={mask.id}>
            <p>
              <b>
                {t(
                  'Nhãn chiếu từ mẫu khác, có thể lệch bờ',
                  'Projected labels from another template; boundaries can differ',
                )}
              </b>
            </p>
            <CreditDetails entry={mask} />
          </div>
        )}
        {name === 'projection' && (
          <p>
            {t(
              'Chiếu mô phỏng từ CT, không phải phim X-quang chụp thật.',
              'Simulated CT projection, not an acquired radiograph.',
            )}
          </p>
        )}
        {active && !ref && <p>{active.accuracy[lang]}</p>}
        {ref && (
          <p>
            {t(
              'Ảnh tham chiếu độc lập, không phải cùng người.',
              'Independent reference, not the same subject.',
            )}
          </p>
        )}
      </div>
    </details>
  )
}
