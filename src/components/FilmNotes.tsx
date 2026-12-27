import { useState } from 'react'
import { MessageSquarePlus, Undo2, Check, X } from 'lucide-react'
import { clamp } from '../lib/space'
import type { DetectorPoint, FilmMark } from '../lib/filmStudy'
import { useText } from '../stores/study'
import { useFilm, undoFilmNote, updateFilmNotes } from '../stores/film'
import { Button } from './ui'

export function FilmNoteTools() {
  const t = useText()
  const drawing = useFilm((s) => s.drawing)
  const count = useFilm((s) => s.marks.length)
  return (
    <>
      <Button
        id="film-note"
        icon={MessageSquarePlus}
        active={drawing}
        label={t('Thêm ghi chú hoặc mũi tên', 'Add note or arrow')}
        onClick={() => useFilm.setState({ drawing: !drawing, draft: undefined })}
      />
      <Button
        id="film-undo"
        icon={Undo2}
        disabled={!count}
        onClick={undoFilmNote}
        label={t('Hoàn tác ghi chú trên hình chiếu', 'Undo projection note')}
      />
    </>
  )
}
export function FilmNoteEditor() {
  const t = useText()
  const { drawing, draft, saved, marks } = useFilm()
  const [text, type] = useState('')
  if (!draft)
    return !saved ? (
      <span className="computing" role="alert">
        {t('Không lưu được ghi chú.', 'Could not save notes.')}
      </span>
    ) : drawing ? (
      <span className="computing film-hint">
        {t(
          'Bấm để ghi chú. Kéo từ đuôi đến đầu mũi tên.',
          'Click to add a note. Drag from tail to arrowhead.',
        )}
      </span>
    ) : null
  return (
    <form
      className="film-editor"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onSubmit={(e) => {
        e.preventDefault()
        updateFilmNotes([...marks, { ...draft, text: text.trim() }])
      }}
    >
      <label htmlFor="film-text">
        {t(
          'Chỉ lưu trên máy. Không nhập thông tin người bệnh.',
          'Saved locally. Do not enter patient information.',
        )}
      </label>
      <div>
        <input
          autoFocus
          id="film-text"
          className="entry"
          placeholder={t('Ghi chú ngắn', 'Short note')}
          maxLength={72}
          value={text}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') useFilm.setState({ drawing: false, draft: undefined })
          }}
        />
        <Button id="film-save" type="submit" icon={Check} label={t('Lưu ghi chú', 'Save note')} />
        <Button
          icon={X}
          label={t('Hủy', 'Cancel')}
          onClick={() => useFilm.setState({ drawing: false, draft: undefined })}
        />
      </div>
    </form>
  )
}

type Box = { x: number; y: number; dw: number; dh: number }
export function paintFilmNotes(
  c: CanvasRenderingContext2D,
  box: Box,
  w: number,
  h: number,
  marks: FilmMark[],
  pin?: DetectorPoint,
) {
  const at = ([u, v]: DetectorPoint) => [box.x + u * box.dw, box.y + v * box.dh]
  c.save()
  c.font = '600 13px "Inter Variable",sans-serif'
  c.lineWidth = 2
  c.shadowBlur = 3
  c.shadowColor = '#071016'
  c.textAlign = 'left'
  c.textBaseline = 'middle'
  c.strokeStyle = c.fillStyle = '#67f2d6'
  for (const m of marks) {
    const [x, y] = at(m.at)
    const [sx, sy] = m.from ? at(m.from) : [x + (x > w / 2 ? 36 : -36), y + (y > h / 2 ? -30 : 30)]
    const a = Math.atan2(y - sy, x - sx)
    c.beginPath()
    c.moveTo(sx, sy)
    c.lineTo(x, y)
    for (const offset of [-0.47, 0.47]) {
      c.moveTo(x, y)
      c.lineTo(x - 10 * Math.cos(a + offset), y - 10 * Math.sin(a + offset))
    }
    c.stroke()
    if (!m.text || sx < 0 || sy < 0 || sx > w || sy > h) continue
    const width = Math.min(c.measureText(m.text).width, w - 26)
    const tx = clamp(sx - (sx < x ? width : 0), 10, w - width - 10),
      ty = clamp(sy + (sy < y ? -10 : 10), 14, h - 14)
    c.fillStyle = 'rgba(4,14,18,0.88)'
    c.fillRect(tx - 5, ty - 10, width + 10, 20)
    c.fillStyle = '#a3ffec'
    c.fillText(m.text, tx, ty, width)
  }
  if (pin) {
    const [x, y] = at(pin)
    c.beginPath()
    c.arc(x, y, 6, 0, Math.PI * 2)
    c.strokeStyle = '#ffd082'
    c.stroke()
    c.beginPath()
    c.arc(x, y, 1.7, 0, Math.PI * 2)
    c.fillStyle = '#ffd082'
    c.fill()
  }
  c.restore()
}
