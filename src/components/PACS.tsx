import {
  MousePointer2,
  Hand,
  ZoomIn,
  SunMedium,
  Ruler,
  Pipette,
  FlipHorizontal,
  RotateCw,
  Contrast,
  Undo2,
  Scan,
  ArrowUpRight,
  MessageSquarePlus,
  NotebookPen,
} from 'lucide-react'
import { activeVolume, useStudy, change, useText, get, isBlind } from '../stores/study'
import { disease } from '../lib/pathology'
import type { Tool } from '../stores/study'
import { presets } from '../lib/catalog'
import { Button, Pop, Split } from './ui'
import { Notes } from './SourcesPanel'
import imaging from '../data/imaging.json'
import { undoMark } from '../stores/annotations'

export default function PACS() {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    tool = useStudy((s) => s.tool)
  const flip = useStudy((s) => s.flip),
    invert = useStudy((s) => s.invert),
    quarter = useStudy((s) => s.quarter)
  const wl = useStudy((s) => s.presetId),
    marks = useStudy((s) => s.marks)
  const vol = useStudy((s) => activeVolume(s))
  const dataset = useStudy((s) => s.dataset)
  const inQuiz = useStudy((s) => s.mode === 'quiz')
  const blind = useStudy(isBlind),
    path = useStudy((s) => (s.mode === 'pathology' ? disease(s.caseId) : undefined))
  const hu = vol?.hu ?? false,
    local = useStudy((s) => s.isLocal)
  const note = imaging.find(
    (i) => i.id === (local ? (vol?.format === 'nifti' ? 'nifti' : 'dicom') : hu ? 'atlas-sample' : 'mri'),
  )!
  const choices: [Tool, typeof Ruler, string][] = [
    ['select', MousePointer2, t('Chọn điểm', 'Pick point')],
    ['pan', Hand, t('Di chuyển ảnh', 'Pan')],
    ['zoom', ZoomIn, t('Phóng to / thu nhỏ', 'Zoom')],
    ['window', SunMedium, t('Kéo để đổi W/L · Chuột phải', 'Adjust W/L · Right drag')],
    ['measure', Ruler, t('Đo chiều dài', 'Measure distance')],
    [
      'hu',
      Pipette,
      hu && !get().volume?.partner ? t('Đo HU', 'Probe HU') : t('Đo giá trị voxel', 'Sample intensity'),
    ],
    ['arrow', ArrowUpRight, t('Vẽ mũi tên', 'Draw arrow')],
    ['note', MessageSquarePlus, t('Đặt ghi chú', 'Add note')],
  ]
  return (
    <>
      <Split />
      {choices
        .filter(([k]) =>
          inQuiz ? !['arrow', 'note', 'measure', 'hu'].includes(k) : !blind || !['arrow', 'note'].includes(k),
        )
        .map(([id, Icon, label]) => (
          <Button
            key={id}
            icon={Icon}
            id={id}
            label={label}
            active={tool === id}
            onClick={() => change({ tool: id })}
          />
        ))}
      <Pop
        id="wl"
        text={
          <span>{hu ? (presets.find((p) => p.id === wl)?.[lang] ?? t('Tùy chỉnh', 'Custom')) : 'W/L'}</span>
        }
        label={hu ? t('Cửa sổ CT', 'CT windows') : t('Cửa sổ tín hiệu', 'Signal window')}
      >
        {vol?.window && (
          <Button label={t('Khôi phục W/L', 'Reset W/L')} onClick={() => change(vol.window!)}>
            {t('Khôi phục W/L', 'Reset W/L')} · {vol.modality}
          </Button>
        )}
        {hu &&
          presets.map((p) => (
            <div key={p.id} className="preset">
              <Button label={p[lang]} active={p.id === wl} onClick={() => get().setPreset(p.id)}>
                {p[lang]}{' '}
                <span className="num">
                  {p.width}/{p.level}
                </span>
              </Button>
              <Notes ids={p.referenceId} />
            </div>
          ))}
        <p className="menu-note">
          {t(
            'Kéo chuột phải: ngang đổi W, dọc đổi L. Giá trị điểm lấy từ voxel gần nhất.',
            'Right drag: horizontal W, vertical L. Values use the nearest voxel.',
          )}{' '}
          {path ? (
            !blind && <Notes ids={[path.sourceId]} />
          ) : !local && !hu && !vol?.partner && !get().volume?.partner ? (
            <>
              {vol?.modality} ·{' '}
              {t(
                'Tín hiệu tương đối của chuỗi này, không phải HU.',
                'Relative signal in this sequence, not HU.',
              )}
              <Notes ids={dataset.referenceId} />
            </>
          ) : (
            <>
              {note[lang]}
              <Notes ids={note.referenceId} />
            </>
          )}
        </p>
      </Pop>
      <Split />
      <Button
        label={t('Lật ngang', 'Flip horizontal')}
        icon={FlipHorizontal}
        active={flip}
        onClick={() => change({ flip: !flip })}
      />
      <Button
        label={t('Xoay 90°', 'Rotate 90°')}
        icon={RotateCw}
        onClick={() => change({ quarter: (quarter + 1) % 4 })}
      />
      <Button
        label={t('Đảo sắc độ', 'Invert')}
        icon={Contrast}
        active={invert}
        onClick={() => change({ invert: !invert })}
      />
      <Button
        label={t('Vừa khung', 'Fit image')}
        icon={Scan}
        onClick={() => change({ pan: [0, 0], zoom: 1, quarter: 0, flip: false })}
      />
      {!!marks.length && !blind && !inQuiz && (
        <>
          <Button
            id="undo"
            label={t('Hoàn tác', 'Undo last mark') + ' (Ctrl+Z)'}
            icon={Undo2}
            onClick={undoMark}
          />
          <Button
            id="marks"
            label={t('Danh sách chú thích', 'View annotations')}
            icon={NotebookPen}
            onClick={() => change({ modal: 'marks' })}
          >
            {marks.length}
          </Button>
        </>
      )}
    </>
  )
}
