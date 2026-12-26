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
import { useStudy, change, useText, get } from '../stores/study'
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
  const hu = useStudy((s) => s.volume?.hu ?? true),
    local = useStudy((s) => s.isLocal)
  const choices: [Tool, typeof Ruler, string][] = [
    ['select', MousePointer2, t('Chọn điểm', 'Pick point')],
    ['pan', Hand, t('Di chuyển ảnh', 'Pan')],
    ['zoom', ZoomIn, t('Phóng to / thu nhỏ', 'Zoom')],
    ['window', SunMedium, t('Kéo để đổi W/L · Chuột phải', 'Adjust W/L · Right drag')],
    ['measure', Ruler, t('Đo chiều dài', 'Measure distance')],
    ['hu', Pipette, hu ? t('Đo HU', 'Probe HU') : t('Đo giá trị voxel', 'Sample intensity')],
    ['arrow', ArrowUpRight, t('Vẽ mũi tên', 'Draw arrow')],
    ['note', MessageSquarePlus, t('Đặt ghi chú', 'Add note')],
  ]
  return (
    <>
      <Split />
      {choices.map(([id, Icon, label]) => (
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
        text={<span>{presets.find((p) => p.id === wl)?.[lang] ?? t('Tùy chỉnh', 'Custom')}</span>}
        label={t('Cửa sổ CT', 'CT windows')}
      >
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
          )}
          <Notes ids={imaging[local ? 0 : 1].referenceId} />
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
      {!!marks.length && (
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
