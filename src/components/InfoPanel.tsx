import { Crosshair, PanelRightClose, ScanSearch, LocateFixed, Eye, LockKeyhole } from 'lucide-react'
import { change, useText, useStudy, activeItem, shownames, get, activeVolume } from '../stores/study'
import { labelAt } from '../lib/volume'
import type { Structure } from '../lib/catalog'
import { getGroups } from '../lib/catalog'
import { Button } from './ui'
import { Notes, Sources } from './SourcesPanel'
import imaging from '../data/imaging.json'
import Quiz from './Quiz'
import Checklist from './Checklist'
import CaseMode from './CaseMode'
import { SliceGuide, Terms } from './SliceGuide'
import { MeasureGuide, MeasurementLink, hasGuides } from './Measurements'
import { filmView } from '../lib/filmStudy'
import { FilmGuide, FilmPractice } from './FilmStudy'
import { plane, voxelToWorld, dot, sub } from '../lib/space'

function PlaneName() {
  const lang = useStudy((s) => s.lang),
    t = useText()
  const ref = useStudy((s) => {
    const v = s.volume
    if (!v || s.mode !== 'explore' || s.layout === 'projection' || !shownames(s)) return
    const b = plane(v, s.point, s.axis, s.tilt)
    return s.dataset.planes?.find(
      (p) =>
        p.axis === s.axis &&
        p.tilt.every((n, i) => n === s.tilt[i]) &&
        Math.abs(dot(sub(voxelToWorld(p.point, v), b.center), b.n)) < b.step * 0.48,
    )
  })
  if (!ref) return null
  return (
    <div data-section={ref.id} className="plane-name">
      {ref[lang]}
      {ref.approximate ? t(' · Xấp xỉ', ' · Approximate') : ''}
      <Notes ids={ref.referenceId} />
    </div>
  )
}

export function Origin({ item }: { item: Structure }) {
  const t = useText()
  const mode = useStudy((s) => activeVolume(s)?.modality)
  const sample = useStudy((s) =>
    s.dataset.visualSamples?.includes(item.id)
      ? s.volume?.meta?.objects.find((o) => o.id === item.id)?.point[2]
      : undefined,
  )
  const x = item.origin
  if (!x) return null
  const type =
    x.method === 'seeded'
      ? t('Bán tự động · có điểm mồi', 'Semi-automatic · seeded')
      : x.method === 'curated'
        ? t('Atlas có hiệu chỉnh thủ công', 'Manually edited atlas')
        : x.method === 'manual'
          ? t('Thủ công', 'Manual')
          : t('Mặt nạ có sẵn từ bộ dữ liệu', 'Dataset mask')
  return (
    <div className="origin">
      <span>{type}</span>
      {x.coverage && (
        <div className="mask-scope">
          {x.coverage === 'partial'
            ? t('Nhãn một phần', 'Partial mask')
            : t('Nhãn gộp nhiều đoạn', 'Grouped segments')}
          <Notes ids={[x.sourceId]} />
        </div>
      )}
      <div>
        {mode === 'CT'
          ? t('CT · Chưa xác nhận tình trạng cản quang', 'CT · Contrast status unconfirmed')
          : item.modalities?.join(' / ')}{' '}
        · {x.license}
      </div>
      <details>
        <summary>{t('Nguồn nhãn và sai số', 'Mask and limitations')}</summary>
        <div>
          {x.tool} · #{item.labelId}
          <Notes
            ids={item.referenceId.filter((id) =>
              [x.sourceId, 'ts-paper', 'cerebra-paper', 'oks-paper', 'scipy', 'skimage'].includes(id),
            )}
          />
        </div>
        <code>{x.mask.join(' + ')}</code>
        <div>
          {item.verification === 'manual'
            ? t('Đã kiểm tra thủ công.', 'Manually checked.')
            : item.verification === 'automatic'
              ? t(
                  'Đã kiểm tra tự động, chưa được xác nhận lâm sàng.',
                  'Automated checks only, no clinical validation.',
                )
              : t('Chưa kiểm tra.', 'Unchecked.')}
        </div>
        {sample !== undefined && (
          <button
            className="term-link"
            data-sample={sample}
            onClick={() => {
              get().setAxis('axial')
              get().focus(item.id)
              if (innerWidth <= 960) change({ right: false })
            }}
          >
            {t('Mẫu đối chiếu kỹ thuật · lát ngang ', 'Technical sample · axial slice ')}
            {sample + 1}
          </button>
        )}
        <div>
          {t(
            'Ranh giới có thể lệch, nhất là cấu trúc nhỏ. Không suy ra vị trí van, vách hay dây chằng khi không có nhãn.',
            'Edges can differ, especially on small structures. Do not infer unlabelled valves, septa or ligaments.',
          )}
        </div>
      </details>
    </div>
  )
}

export function Anatomy() {
  const t = useText(),
    current = useStudy(activeItem),
    names = useStudy(shownames),
    lang = useStudy((s) => s.lang),
    dataset = useStudy((s) => s.dataset)
  const item = current
  const locked = useStudy((s) => s.lock && s.mode === 'explore')
  if (!item)
    return (
      <div className="empty">
        {t(
          'Chọn một cấu trúc trên mô hình, lát cắt hoặc danh sách.',
          'Select a structure in the model, slice, or list.',
        )}
      </div>
    )
  if (!names)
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
        {item.hierarchy?.organ &&
        item.hierarchy.organ[lang] !== group?.[lang] &&
        item.hierarchy.organ[lang] !== item[lang]
          ? ' / ' + item.hierarchy.organ[lang]
          : ''}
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
      <div className="locate-actions">
        <Button
          className="focus-button"
          icon={LocateFixed}
          size={16}
          label={t('Định vị cấu trúc', 'Locate structure')}
          onClick={() => get().focus(item.id)}
        >
          {t('Định vị cấu trúc', 'Locate structure')}
        </Button>
        {locked && (
          <Button
            label={t('Bỏ khóa, hiện rõ các cấu trúc khác', 'Unlock and restore other structures')}
            icon={LockKeyhole}
            id="unlock"
            className="unlock"
            size={15}
            onClick={() => change({ lock: false, selected: 0, hovered: 0 })}
          />
        )}
      </div>
      <MeasurementLink item={item} />
      <h3>{t('Giải phẫu', 'Anatomy')}</h3>
      <p>
        <Terms value={item.description[lang]} />
        <Notes ids={item.referenceId.slice(0, 2)} />
      </p>
      <h3>
        <ScanSearch size={15} />
        {t('Khi đọc phim', 'On imaging')}
      </h3>
      <p>
        <Terms value={item.clinical[lang]} />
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
      <Origin item={item} />
      <Sources ids={[...new Set([...item.referenceId, ...(template?.referenceId ?? [])])]} item={item} />
    </div>
  )
}
function Coordinates() {
  const p = useStudy((s) => s.point)
  const name = useStudy(
    (s) =>
      s.volume &&
      shownames(s) &&
      s.layout !== 'projection' &&
      (s.projectLabels || !s.dataset.transferred?.includes(activeVolume(s)?.window?.presetId ?? '')) &&
      s.items.find(
        (it) =>
          it.id === labelAt(s.volume!, p) &&
          !s.hidden.includes(it.id) &&
          s.alpha[it.group] !== 0 &&
          !s.exclude.includes(it.category ?? ''),
      )?.[s.lang],
  )
  return (
    <div className="cursor-readout">
      {name && (
        <div className="cursor-name">
          <Crosshair size={13} />
          {name}
        </div>
      )}
      <div className="position num" title="RAS (mm)">
        {!name && <Crosshair size={14} />}
        {p.map((k, i) => (
          <span key={i}>
            <b>{'XYZ'[i]}</b> {k.toFixed(1)}
          </span>
        ))}
        <span>mm</span>
      </div>
    </div>
  )
}
export default function InfoPanel() {
  const t = useText(),
    mode = useStudy((s) => s.mode),
    right = useStudy((s) => s.right)
  const tab = useStudy((s) => s.infoTab)
  const measure = useStudy((s) => hasGuides(s.dataset.id))
  const tabs = useStudy((s) => s.mode === 'explore' && s.layout !== 'projection' && shownames(s))
  const showMap = tabs && tab === 'slice'
  const measuring = tabs && measure && tab === 'measure'
  const article = useStudy((s) => (s.mode === 'explore' && s.infoTab === 'item' ? s.selected : 0))
  const dataset = useStudy((s) => s.dataset)
  const angle = useStudy((s) => (s.layout === 'projection' ? s.projectionAngle : undefined))
  const view = angle == null ? undefined : filmView(dataset, angle)
  const titles = {
    pathology: t('Bệnh học hình ảnh', 'Imaging pathology'),
    explore: t('Thông tin', 'Information'),
    quiz: t('Trắc nghiệm', 'Quiz'),
    cases: t('Ca lâm sàng', 'Cases'),
    check: t('Đọc phim hệ thống', 'Systematic review'),
  }
  return (
    <aside className={'rail info info-' + mode} style={right ? {} : { display: 'none' }}>
      <header className="rail-h">
        <h2>{titles[mode]}</h2>
        <Button
          className="ml-auto"
          label={t('Thu gọn thông tin', 'Collapse information')}
          icon={PanelRightClose}
          size={16}
          onClick={() => change({ right: false })}
        />
      </header>
      {tabs && (
        <div className="tree-switch info-switch">
          <button
            id="show-item"
            aria-pressed={!showMap && !measuring}
            onClick={() => change({ infoTab: 'item' })}
          >
            {t('Cấu trúc', 'Structure')}
          </button>
          <button id="show-map" aria-pressed={showMap} onClick={() => change({ infoTab: 'slice' })}>
            {t('Đối chiếu lát', 'Slice guide')}
          </button>
          {measure && (
            <button id="show-measure" aria-pressed={measuring} onClick={() => change({ infoTab: 'measure' })}>
              {t('Đo', 'Measure')}
            </button>
          )}
        </div>
      )}
      <section className="info-scroll" key={mode + (showMap ? 'slice' : measuring ? 'measure' : article)}>
        <PlaneName />
        {view && mode === 'quiz' ? (
          <FilmPractice key={dataset.id + ':' + view.angle} view={view} />
        ) : view && mode === 'explore' ? (
          <FilmGuide view={view}>
            <Anatomy />
          </FilmGuide>
        ) : mode === 'quiz' ? (
          <Quiz />
        ) : mode === 'check' ? (
          <Checklist />
        ) : mode === 'cases' ? (
          <CaseMode />
        ) : showMap ? (
          <SliceGuide />
        ) : measuring ? (
          <MeasureGuide />
        ) : (
          <Anatomy />
        )}
      </section>
      <Coordinates />
    </aside>
  )
}
