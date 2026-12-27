import { useEffect, useState } from 'react'
import {
  Compass,
  ChevronLeft,
  ChevronRight,
  PanelLeft,
  PanelRight,
  RotateCcw,
  ChevronsUpDown,
  Columns2,
  LayoutGrid,
  CircleHelp,
  Layers,
  ScanLine,
  ScanSearch,
  BookOpenCheck,
} from 'lucide-react'
import { ProjectionBar, ProjectionTools } from './Radiograph'
import {
  FolderOpen,
  ArrowLeft,
  Layers3,
  ClipboardList,
  Stethoscope,
  BookOpen,
  Info,
  SquareSplitHorizontal as Compare,
  Settings2,
} from 'lucide-react'
import { setLayout, switchMode } from '../stores/modes'
import { filmQuiz, filmScope, startFilmQuiz, resetView, undoFilmNote } from '../stores/film'
import type { Mode } from '../stores/study'
import { questions, cases, checklist } from '../lib/learning'
import PACS from './PACS'
import LabelControls from './LabelControls'
import { StandardSections } from './SliceGuide'
import { primary } from '../lib/catalog'
import { get, change, step, useStudy, useText, isBlind } from '../stores/study'
import { enterPathology, backToAtlas, beginReading, openDisease } from '../stores/pathology'
import { axNames, datasets } from '../lib/catalog'
import { plane, axes, clamp } from '../lib/space'
import type { Volume } from '../lib/volume'
import { Brand, Button, Pop, Split } from './ui'
import { undoMark } from '../stores/annotations'
export function Head() {
  const lang = useStudy((s) => s.lang),
    t = useText()
  const mode = useStudy((s) => s.mode),
    local = useStudy((s) => s.isLocal),
    ds = useStudy((s) => s.dataset.id)
  const loaded = useStudy((s) => s.ready)
  const path = mode === 'pathology',
    reading = useStudy((s) => s.readMode)
  const nav: [Mode, typeof Compass, string, boolean][] = [
    ['explore', Compass, t('Khám phá', 'Explore'), true],
    ['quiz', Layers3, t('Trắc nghiệm', 'Quiz'), questions.some((q) => q.dataset === ds)],
    ['cases', Stethoscope, t('Ca lâm sàng', 'Cases'), cases.some((q) => q.dataset === ds)],
    ['check', ClipboardList, t('Đọc phim', 'Checklist'), checklist.some((q) => q.dataset === ds)],
  ]
  return (
    <header className="top">
      <Brand />
      {!local ? (
        <nav aria-label={t('Khu vực học', 'Study area')}>
          <Button
            label={t('Giải phẫu', 'Anatomy')}
            className="area"
            active={!path}
            id="anatomy"
            onClick={() => (path ? backToAtlas() : switchMode('explore'))}
          >
            {t('Giải phẫu', 'Anatomy')}
          </Button>
          <Button
            label={t('Bệnh học hình ảnh', 'Imaging pathology')}
            className="area"
            active={path}
            id="pathology"
            onClick={enterPathology}
          >
            {t('Bệnh học hình ảnh', 'Imaging pathology')}
          </Button>
          <Split />
          {path ? (
            <div className="path-modes segmented">
              <Button
                icon={ScanSearch}
                label={t('Học theo bệnh', 'Study')}
                aria-label={t('Học theo bệnh', 'Study')}
                id="path-learn"
                active={!reading}
                onClick={() => {
                  if (reading) void openDisease(get().caseId)
                  else change({ left: true, right: innerWidth > 960 })
                }}
              >
                <span>{t('Học theo bệnh', 'Study')}</span>
              </Button>
              <Button
                icon={BookOpenCheck}
                label={t('Tự đọc phim', 'Self-read')}
                aria-label={t('Tự đọc phim', 'Self-read')}
                id="path-self"
                active={reading}
                disabled={!loaded && !reading && !get().volume}
                onClick={() => (reading ? change({ right: true, left: false }) : beginReading())}
              >
                <span>{t('Tự đọc phim', 'Self-read')}</span>
              </Button>
            </div>
          ) : (
            nav
              .filter((row) => row[3])
              .map(([id, icon, label]) => (
                <Button
                  key={id}
                  id={id}
                  icon={icon}
                  label={label}
                  aria-label={label}
                  className="anatomy-mode"
                  active={mode === id}
                  disabled={!loaded}
                  onClick={() => {
                    if (id !== 'quiz' || !startFilmQuiz()) switchMode(id)
                  }}
                >
                  <span>{label}</span>
                </Button>
              ))
          )}
        </nav>
      ) : (
        <span className="local-name">{t('Tệp tại máy · Không tải lên', 'Local file · No upload')}</span>
      )}
      <div className="end-tools">
        <Button
          id="library"
          label={t('Tài liệu tham khảo', 'References')}
          icon={BookOpen}
          onClick={() => change({ modal: 'sources', sourceId: '' })}
        >
          <span>{t('Tài liệu', 'References')}</span>
        </Button>
        <Button
          id="credits"
          label={t('Dữ liệu và giấy phép', 'Credits and licenses')}
          icon={Info}
          onClick={() => change({ modal: 'credits' })}
        />
        <Button
          id="guide"
          label={t('Hướng dẫn nhanh', 'Quick guide')}
          icon={CircleHelp}
          onClick={() => change({ modal: 'guide' })}
        />
        <Button
          id="settings"
          label={t('Cài đặt', 'Settings')}
          icon={Settings2}
          onClick={() => change({ modal: 'settings' })}
        />
        <Split />
        <Button
          label={t('Chuyển sang tiếng Anh', 'Switch to Vietnamese')}
          aria-label={t('VI · Chuyển sang tiếng Anh', 'EN · Switch to Vietnamese')}
          className="lang"
          onClick={() => change({ lang: lang === 'vi' ? 'en' : 'vi' })}
        >
          {lang === 'vi' ? 'VI' : 'EN'}
        </Button>
      </div>
    </header>
  )
}
export function Toolbar() {
  const t = useText(),
    left = useStudy((s) => s.left),
    right = useStudy((s) => s.right)
  const d = useStudy((s) => s.dataset),
    lang = useStudy((s) => s.lang)
  const layout = useStudy((s) => s.layout)
  const local = useStudy((s) => s.isLocal)
  const study = useStudy((s) => s.mode === 'cases' || s.mode === 'quiz')
  const quiz = useStudy((s) => s.mode === 'quiz')
  const locationQuiz = useStudy((s) => s.mode === 'quiz' && s.drill !== 'name')
  const linked = useStudy((s) => !!s.volume?.partner)
  const alternate = useStudy((s) => s.alternate)
  const canCompare = useStudy((s) => s.ready && (s.volume?.hu || !!s.volume?.partner) && s.mode !== 'cases')
  const series = useStudy((s) => s.volume)
  return (
    <div className="tools">
      <div className="layouts">
        {!left && !local && !study && (
          <Button
            id="open-left"
            label={t('Mở cấu trúc', 'Open structures')}
            icon={PanelLeft}
            onClick={() => change(innerWidth <= 960 ? { left: true, right: false } : { left: true })}
          />
        )}
        {local && (
          <Button
            icon={ArrowLeft}
            label={t('Đóng tệp và về atlas', 'Close file and return to atlas')}
            onClick={() => get().chooseDataset(primary)}
          >
            Atlas
          </Button>
        )}
        {!local && (
          <Pop
            id="dataset"
            label={t('Bộ dữ liệu', 'Dataset')}
            text={<span>{d.name[lang]}</span>}
            icon={Layers}
          >
            {datasets.map((ds) => (
              <Button
                key={ds.id}
                id={'dataset-' + ds.id}
                active={d.id === ds.id}
                label={ds.name[lang]}
                onClick={() => {
                  if (ds !== d) get().chooseDataset(ds)
                }}
              >
                {ds.modality} · {ds.name[lang]}
              </Button>
            ))}
          </Pop>
        )}
        <Button
          icon={FolderOpen}
          id="files"
          label={t('Mở NIfTI hoặc DICOM', 'Open NIfTI or DICOM')}
          onClick={() => change({ modal: 'files' })}
        />
        <Split />
        {linked && !quiz && (
          <div className="segmented series">
            {[series!, series!.partner!].map((vol, i) => (
              <Button
                key={i}
                label={
                  vol.modality +
                  ' · ' +
                  t('Đưa vào khung A', 'Set as pane A') +
                  (local ? ' · ' + (i + 1) : '')
                }
                id={'series-' + i}
                active={alternate === Boolean(i)}
                onClick={() => get().setSeries(Boolean(i))}
              >
                {local ? i + 1 : vol.window?.presetId}
              </Button>
            ))}
          </div>
        )}
        {!locationQuiz && (
          <>
            <Button
              id="pair"
              label={t('Khung liên kết', 'Linked view')}
              active={layout === 'pair'}
              icon={Columns2}
              onClick={() => setLayout('pair')}
            >
              <span>
                {local ? (alternate ? series?.partner?.modality : d.modality) : '3D + ' + d.modality}
              </span>
            </Button>
            <Button
              id="mpr"
              label="MPR"
              active={layout === 'mpr'}
              icon={LayoutGrid}
              onClick={() => setLayout('mpr')}
            >
              MPR
            </Button>
            {canCompare && !quiz && (
              <Button
                id="compare"
                label={
                  linked
                    ? t('So sánh hai chuỗi cùng tọa độ', 'Compare linked series')
                    : t('So sánh hai cửa sổ cùng CT', 'Compare two windows of the same CT')
                }
                active={layout === 'compare'}
                icon={Compare}
                onClick={() => setLayout('compare')}
              >
                <span>{linked && !local ? 'T1 / T2' : t('So sánh', 'Compare')}</span>
              </Button>
            )}
          </>
        )}
        {series?.hu && !linked && !study && series.dims[2] > 1 && (
          <Button
            id="xray"
            icon={ScanLine}
            active={layout === 'projection'}
            disabled={series.quality !== 'full' || !canCompare}
            label={t('X-quang mô phỏng từ CT', 'Simulated X-ray from CT')}
            onClick={() => setLayout('projection')}
          >
            <span>{t('X-quang', 'X-ray')}</span>
          </Button>
        )}
      </div>
      <div className="pacs">{layout === 'projection' ? <ProjectionTools /> : <PACS />}</div>
      <div className="tool-end ml-auto flex items-center gap-1">
        {!study && !local && <LabelControls />}
        <Button label={t('Đặt lại', 'Reset') + ' (R)'} icon={RotateCcw} onClick={resetView} />
        {!right && !local && (
          <Button
            id="open-right"
            label={t('Mở thông tin', 'Open information')}
            icon={PanelRight}
            onClick={() => change(innerWidth <= 960 ? { right: true, left: false } : { right: true })}
          />
        )}
      </div>
    </div>
  )
}
export function Transport({ v }: { v: Volume }) {
  const axis = useStudy((s) => s.axis),
    tilt = useStudy((s) => s.tilt),
    p = useStudy((s) => s.point),
    lang = useStudy((s) => s.lang),
    t = useText()
  const b = plane(v, p, axis, tilt)
  const projection = useStudy((s) => s.layout === 'projection')
  if (projection) return <ProjectionBar />
  return (
    <div className="transport">
      <div className="segmented">
        {axes.map((key, i) => (
          <Button
            key={key}
            id={'axis-' + key}
            label={axNames[key][lang] + ' (' + (i + 1) + ')'}
            active={axis === key}
            onClick={() => get().setAxis(key)}
          >
            {axNames[key][lang]}
          </Button>
        ))}
      </div>
      <Pop label={t('Nghiêng mặt cắt', 'Oblique plane')} icon={ChevronsUpDown} side="up">
        {tilt.map((val, i) => (
          <div key={i} className="opacity">
            <label htmlFor={'tilt-' + i}>
              {t('Nghiêng', 'Tilt')} {'UV'[i]} <span>{val}°</span>
            </label>
            <input
              id={'tilt-' + i}
              aria-valuetext={val + '°'}
              type="range"
              min="-80"
              max="80"
              value={val}
              onChange={(e) => change({ tilt: i ? [tilt[0], +e.target.value] : [+e.target.value, tilt[1]] })}
            />
          </div>
        ))}
        <Button
          icon={RotateCcw}
          label={t('Đặt lại góc', 'Reset angle')}
          onClick={() => change({ tilt: [0, 0] })}
        >
          {t('Đặt lại góc', 'Reset angle')}
        </Button>
      </Pop>
      <StandardSections />
      <Split />
      <Button
        icon={ChevronLeft}
        label={t('Lát trước', 'Previous slice') + ' (↓)'}
        disabled={b.index === 0}
        onClick={() => step(-1)}
      />
      <input
        id="slice"
        aria-label={t('Lát cắt', 'Slice')}
        type="range"
        min="1"
        max={b.count}
        value={b.index + 1}
        onChange={(e) => get().setSlice(+e.target.value - 1)}
        style={{ backgroundSize: (b.index / Math.max(1, b.count - 1)) * 100 + '% 100%' }}
      />
      <Button
        icon={ChevronRight}
        label={t('Lát sau', 'Next slice') + ' (↑)'}
        disabled={b.index === b.count - 1}
        onClick={() => step(1)}
      />
      <output className="num" htmlFor="slice">
        <b>{b.index + 1}</b> / {b.count}
      </output>
    </div>
  )
}
export function useKeys() {
  const [activating, set] = useState(0)
  useEffect(() => {
    if (activating) document.getElementById('search')?.focus()
  }, [activating])
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      const s = get(),
        key = e.key.toLowerCase()
      if (s.modal !== 'none') return
      if ((e.ctrlKey || e.metaKey) && key === 'k') {
        e.preventDefault()
        if (!s.isLocal && s.mode !== 'cases' && s.mode !== 'quiz' && !isBlind(s)) {
          change({ left: true, right: innerWidth > 960 && s.right, labels: true })
          set((x) => x + 1)
        }
        return
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        key === 'z' &&
        !(e.target as Element)?.matches('input,textarea,[contenteditable]')
      ) {
        e.preventDefault()
        if (filmScope(s)) undoFilmNote()
        else if (!isBlind(s) && s.mode !== 'quiz') undoMark()
        return
      }
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        (e.target as Element)?.matches('input,textarea,select,[contenteditable]')
      )
        return
      if (key === 'escape') {
        change({ max: '', tool: 'select' })
        return
      }
      if (key === 'r') resetView()
      else if (filmQuiz(s)) return
      else if (key === 'l' && !isBlind(s) && s.mode !== 'quiz') change({ labels: !s.labels })
      else if (key === 'd') change({ debug: !s.debug })
      else if (s.volume?.meta?.illustration) {
        if (key === '+' || key === '=' || key === '-')
          change({ zoom: clamp(s.zoom * (key === '-' ? 0.8 : 1.25), 1, 6) })
        else return
      } else if (['1', '2', '3'].includes(key)) {
        if (s.layout === 'projection') setLayout('pair')
        s.setAxis(axes[+key - 1])
      } else if (
        s.layout === 'projection' &&
        ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'pageup', 'pagedown'].includes(key)
      ) {
        const delta =
          (['arrowup', 'arrowright', 'pagedown'].includes(key) ? 1 : -1) * (key.startsWith('page') ? 10 : 1)
        change({ projectionAngle: clamp(s.projectionAngle + delta, -90, 90) })
      } else if (['arrowup', 'arrowright', 'pagedown'].includes(key)) step(key === 'pagedown' ? 10 : 1)
      else if (['arrowdown', 'arrowleft', 'pageup'].includes(key)) step(key === 'pageup' ? -10 : -1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [])
}
