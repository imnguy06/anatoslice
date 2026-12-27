import { useState } from 'react'
import {
  BookOpenCheck,
  ClipboardList,
  Columns2,
  Eye,
  EyeOff,
  FileText,
  LocateFixed,
  MapPin,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
} from 'lucide-react'
import { change, get, useStudy, useText, isBlind } from '../../stores/study'
import { disease, levels, modalities, studyTypes, type Disease, pathWarning } from '../../lib/pathology'
import { openDisease, showTarget, toggleLesion, toggleComparison } from '../../stores/pathology'
import { Button, Split } from '../ui'
import { Notes, Sources } from '../SourcesPanel'
import PACS from '../PACS'
import SelfReadMode from './SelfReadMode'
import ReadingChecklist from './ReadingChecklist'

export function CaseTools() {
  const t = useText(),
    lang = useStudy((s) => s.lang)
  const c = useStudy((s) => disease(s.caseId)),
    v = useStudy((s) => s.volume)
  const left = useStudy((s) => s.left),
    right = useStudy((s) => s.right),
    blind = useStudy(isBlind)
  const ready = useStudy((s) => s.ready),
    split = useStudy((s) => s.pathSplit),
    loading = useStudy((s) => s.controlStatus === 'loading')
  const hidden = useStudy((s) => s.hidden),
    alt = useStudy((s) => s.alternate),
    read = useStudy((s) => s.readMode)
  if (!v || !c) return null
  const active = !hidden.includes(c.lesion)
  return (
    <div className="tools case-tools">
      <div className="layouts">
        {!blind && !left && (
          <Button
            id="path-index"
            icon={PanelLeftOpen}
            label={t('Mở danh mục bệnh', 'Open disease index')}
            aria-label={t('Danh mục bệnh', 'Index of diseases')}
            onClick={() => change({ left: true, ...(innerWidth <= 960 ? { right: false } : {}) })}
          >
            <span>{t('Danh mục', 'Index')}</span>
          </Button>
        )}
        {v.partner && (
          <div className="segmented series">
            {[v, v.partner].map((vol, i) => (
              <Button
                key={i}
                label={vol.modality}
                id={'case-series-' + i}
                active={alt === Boolean(i)}
                onClick={() => get().setSeries(Boolean(i))}
              >
                {vol.window?.presetId}
              </Button>
            ))}
          </div>
        )}
        {!blind && (
          <Button
            id="path-layer"
            active={active}
            icon={active ? Eye : EyeOff}
            label={t('Bật hoặc tắt lớp tổn thương', 'Toggle lesion overlay')}
            aria-label={c.image ? t('Vùng gợi ý', 'Hint') : t('Tổn thương', 'Lesion')}
            onClick={toggleLesion}
          >
            <span>{c.image ? t('Vùng gợi ý', 'Hint') : t('Tổn thương', 'Lesion')}</span>
          </Button>
        )}
        {!blind && (
          <Button
            id="center-lesion"
            icon={LocateFixed}
            label={t('Đến vùng tổn thương', 'Locate lesion')}
            onClick={showTarget}
          />
        )}
        <Button
          id="path-compare"
          icon={Columns2}
          label={t('Đối chiếu với phim bình thường', 'Compare with normal reference')}
          aria-label={loading ? t('Đang tải phim đối chiếu', 'Loading control') : t('So sánh', 'Compare')}
          disabled={!ready && !split && !loading}
          aria-busy={loading}
          active={split || loading}
          onClick={() => void toggleComparison()}
        >
          <span>{loading ? t('Đang tải', 'Loading') : t('So sánh', 'Compare')}</span>
        </Button>
        {blind && (
          <Button
            id="path-pin"
            icon={MapPin}
            label={t('Đặt điểm trên phim', 'Mark the image')}
            onClick={() => change({ tool: 'select', right: innerWidth > 960 })}
          >
            {t('Đánh dấu', 'Mark')}
          </Button>
        )}
      </div>
      {c.image ? (
        <span className="static-tools">
          {studyTypes.still[lang]} · {t('Chỉ phóng ảnh', 'Zoom only')}
        </span>
      ) : (
        <div className="pacs">
          <PACS />
        </div>
      )}
      <div className="tool-end ml-auto flex items-center gap-1">
        <Split />
        <Button icon={RotateCcw} label={t('Đặt lại', 'Reset') + ' (R)'} onClick={() => get().reset()} />
        {!right && (
          <Button
            icon={PanelRightOpen}
            label={
              read ? t('Mở phần tự đọc', 'Open self-read') : t('Mở thông tin bệnh', 'Open case information')
            }
            id="path-details"
            aria-label={read ? t('Tự đọc', 'Self-read') : t('Thông tin', 'Details')}
            onClick={() => change({ right: true, ...(innerWidth <= 1150 ? { left: false } : {}) })}
          >
            <span>{read ? t('Tự đọc', 'Self-read') : t('Thông tin', 'Details')}</span>
          </Button>
        )}
      </div>
    </div>
  )
}
function Details({ c, skipSigns }: { c: Disease; skipSigns: boolean }) {
  const lang = useStudy((s) => s.lang),
    t = useText()
  const blocks = [
    ['signs', t('Dấu hiệu hình ảnh', 'Imaging signs')],
    ['location', t('Vị trí', 'Location')],
    ['differential', t('Chẩn đoán phân biệt', 'Differential diagnosis')],
    ['pitfalls', t('Bẫy khi đọc phim', 'Reading pitfalls')],
    ['classification', t('Phân loại và giới hạn', 'Classification and limits')],
  ] as const
  return (
    <>
      <div className="disease-meta">
        {modalities[c.modality][lang]} · {levels[c.difficulty][lang]}
      </div>
      <h1>
        {c.name[lang]}
        <Notes ids={[c.sourceId, 'icd-vn']} />
      </h1>
      <p className="translation">
        {c.name[lang === 'vi' ? 'en' : 'vi']}
        <br />
        Latin: {c.name.latin}
        <Notes ids={['icd-la']} />
      </p>
      <div className="case-precision">
        <b>{studyTypes[c.dataType][lang]}</b>
        <p>
          {c.accuracy[lang]}
          <Notes
            ids={
              c.image
                ? ['ts2', 'hip-xray']
                : [c.sourceId, ...(c.additionalSource ? [c.additionalSource] : [])]
            }
          />
        </p>
      </div>
      {!skipSigns && (
        <Button
          id="read-this"
          className="read-start"
          icon={BookOpenCheck}
          label={t('Tự đọc ca này', 'Self-read this case')}
          onClick={() => void openDisease(c.id, true)}
        >
          {t('Tự đọc ca này', 'Self-read this case')}
        </Button>
      )}
      <h3>
        {c.historyType === 'cohort'
          ? t('Biểu hiện trong y văn', 'Reported presentations')
          : t('Bệnh sử', 'History')}
      </h3>
      <p>
        {c.history[lang]}
        <Notes ids={c.history.referenceId} />
      </p>
      <p className="history-note">
        {c.historyType === 'separate'
          ? t(
              'Bệnh sử trích từ ca khác, không phải người trên phim.',
              'This published vignette is not the person in the scan.',
            )
          : c.historyType === 'cohort'
            ? t(
                'Mô tả theo nhóm, không gán bệnh sử cho cá nhân trong ảnh.',
                'Group description, not this individual’s history.',
              )
            : t('Bệnh sử đi kèm ảnh gốc.', 'History from the original image record.')}
      </p>
      {blocks.map(([key, title]) =>
        skipSigns && key === 'signs' ? null : (
          <section key={key} className="clinical-block">
            <h3>{title}</h3>
            <p>
              {c[key][lang]}
              <Notes ids={c[key].referenceId} />
            </p>
          </section>
        ),
      )}
      <Sources ids={c.referenceId} />
    </>
  )
}
export default function CaseViewer() {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    right = useStudy((s) => s.right)
  const c = useStudy((s) => disease(s.caseId)),
    reading = useStudy((s) => s.readMode),
    blind = useStudy(isBlind)
  const [steps, check] = useState(false)
  return (
    <aside
      className="rail info path-info"
      style={right ? {} : { display: 'none' }}
      aria-label={t('Thông tin ca', 'Case information')}
    >
      <header className="rail-h">
        {blind ? (
          <h2>{t('Tự đọc phim', 'Self-read')}</h2>
        ) : (
          <div className="info-switch">
            <Button
              label={reading ? t('Kết quả', 'Result') : t('Bệnh học', 'Case notes')}
              id="case-notes"
              icon={FileText}
              active={!steps}
              onClick={() => check(false)}
            >
              {reading ? t('Kết quả', 'Result') : t('Bệnh học', 'Case notes')}
            </Button>
            <Button
              label={t('Trình tự đọc phim', 'Reading checklist')}
              icon={ClipboardList}
              id="case-checklist"
              active={steps}
              onClick={() => check(true)}
            >
              {t('Trình tự đọc', 'Checklist')}
            </Button>
          </div>
        )}
        <Button
          className="ml-auto"
          icon={PanelRightClose}
          label={t('Thu gọn thông tin', 'Collapse information')}
          onClick={() => change({ right: false })}
        />
      </header>
      <div className="info-scroll" key={String(steps) + '-' + String(blind)}>
        <div className="article case-article">
          {!blind && steps ? (
            <ReadingChecklist c={c} />
          ) : (
            <>
              {reading && <SelfReadMode c={c} />}
              {!blind && <Details c={c} skipSigns={reading} />}
            </>
          )}
          <p className="case-warning">{pathWarning[lang]}</p>
        </div>
      </div>
    </aside>
  )
}
