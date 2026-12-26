import { Crosshair, PanelRightClose, ScanSearch, LocateFixed, Eye } from 'lucide-react'
import { change, useText, useStudy, activeItem, shownames, get } from '../stores/study'
import { getGroups } from '../lib/catalog'
import { Button } from './ui'
import { Notes, Sources } from './SourcesPanel'
import imaging from '../data/imaging.json'
import Quiz from './Quiz'
import Checklist from './Checklist'
import CaseMode from './CaseMode'
import { entryByKey, entries, totals } from '../lib/faculty'
import type { Structure } from '../lib/catalog'
import ReviewPanel from './ReviewPanel'

export function Anatomy({ target }: { target?: Structure } = {}) {
  const t = useText(),
    current = useStudy(activeItem),
    names = useStudy(shownames),
    lang = useStudy((s) => s.lang),
    dataset = useStudy((s) => s.dataset)
  const item = target ?? current
  if (!item)
    return (
      <div className="empty">
        {t(
          'Chọn một cấu trúc trên mô hình, lát cắt hoặc danh sách.',
          'Select a structure in the model, slice, or list.',
        )}
      </div>
    )
  if (!names && !target)
    return (
      <div className="empty">
        <Button icon={Eye} label={t('Hiện nhãn', 'Reveal')} onClick={() => change({ labels: true })}>
          {t('Hiện tên cấu trúc', 'Reveal structure')}
        </Button>
      </div>
    )
  const group = getGroups(dataset).find((g) => g.id === item.group)
  const template = dataset.referenceId.includes('icbm') ? imaging.find((i) => i.id === 'mri') : undefined
  return (
    <div className="article" key={item.id}>
      <div className="group-name">
        <span className="dot" style={{ background: item.color }} />
        {group?.[lang]}
      </div>
      <h1>
        {item[lang]}
        {lang === 'vi' && item.referenceId.includes('hippocampus-vi') && <Notes ids={['hippocampus-vi']} />}
      </h1>
      <div className="term">
        <span>{lang === 'vi' ? 'EN' : 'VI'}</span>
        {item[lang === 'vi' ? 'en' : 'vi']}
      </div>
      <div className="term">
        <span>LA</span>
        {item.latin}
      </div>
      {!target && (
        <Button
          className="focus-button"
          icon={LocateFixed}
          size={16}
          label={t('Định vị cấu trúc', 'Locate structure')}
          onClick={() => get().focus(item.id)}
        >
          {t('Định vị cấu trúc', 'Locate structure')}
        </Button>
      )}
      <h3>{t('Giải phẫu', 'Anatomy')}</h3>
      <p>
        {item.description[lang]}
        <Notes ids={item.referenceId.slice(0, 2)} />
      </p>
      <h3>
        <ScanSearch size={15} />
        {t('Khi đọc phim', 'On imaging')}
      </h3>
      <p>
        {item.clinical[lang]}
        <Notes
          ids={(item.referenceId.length > 2 ? item.referenceId.slice(2) : item.referenceId).filter(
            (id) => id !== 'hippocampus-vi',
          )}
        />
      </p>
      {template && (
        <p className="series-note">
          {template[lang]}
          <Notes ids={template.referenceId} />
        </p>
      )}
      <Sources ids={[...new Set([...item.referenceId, ...(template?.referenceId ?? [])])]} item={item} />
    </div>
  )
}
function Coordinates() {
  const p = useStudy((s) => s.point)
  return (
    <div className="position num" title="RAS (mm)">
      <Crosshair size={14} />
      {p.map((k, i) => (
        <span key={i}>
          <b>{'XYZ'[i]}</b> {k.toFixed(1)}
        </span>
      ))}
      <span>mm</span>
    </div>
  )
}
export default function InfoPanel() {
  const t = useText(),
    mode = useStudy((s) => s.mode),
    right = useStudy((s) => s.right)
  const review = useStudy((s) => entryByKey(s.reviewKey))
  const done = useStudy((s) =>
    s.reviewKey && s.facultyNotes ? entries.length - totals(s.facultyNotes).pending : 0,
  )
  const titles = {
    explore: t('Thông tin', 'Information'),
    quiz: t('Trắc nghiệm', 'Quiz'),
    cases: t('Ca lâm sàng', 'Cases'),
    check: t('Đọc phim hệ thống', 'Systematic review'),
  }
  return (
    <aside
      className={'rail info info-' + (review ? 'review' : mode)}
      style={right ? {} : { display: 'none' }}
    >
      <header className="rail-h">
        <h2>{review ? t('Phiếu rà soát', 'Faculty review') : titles[mode]}</h2>
        {review && (
          <span className="small-count" title={t('Số mục đã duyệt', 'Reviewed items')}>
            {done}/{entries.length}
          </span>
        )}
        <Button
          className="ml-auto"
          label={t('Thu gọn thông tin', 'Collapse information')}
          icon={PanelRightClose}
          size={16}
          onClick={() => change({ right: false })}
        />
      </header>
      <section className="info-scroll" key={review ? 'review' : mode}>
        {review ? (
          <ReviewPanel entry={review}>
            {review.kind === 'structure' ? (
              <Anatomy target={review.item} />
            ) : review.lesson ? (
              <CaseMode faculty />
            ) : null}
          </ReviewPanel>
        ) : mode === 'quiz' ? (
          <Quiz />
        ) : mode === 'check' ? (
          <Checklist />
        ) : mode === 'cases' ? (
          <CaseMode />
        ) : (
          <Anatomy />
        )}
      </section>
      <Coordinates />
    </aside>
  )
}
