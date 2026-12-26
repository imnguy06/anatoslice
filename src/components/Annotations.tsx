import { useState } from 'react'
import { Trash2, LocateFixed, Check } from 'lucide-react'
import { get, change, useStudy, useText } from '../stores/study'
import { updateMarks, locateMark } from '../stores/annotations'
import { axNames } from '../lib/catalog'
import type { Axis } from '../lib/space'
import { distance } from '../lib/marks'
import { Button, Modal } from './ui'

export default function Annotations() {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    modal = useStudy((s) => s.modal)
  const pending = useStudy((s) => s.pending),
    marks = useStudy((s) => s.marks),
    local = useStudy((s) => s.isLocal)
  const [text, set] = useState('')
  const close = () => change({ modal: 'none', pending: undefined })
  const info = local
    ? t(
        'Tệp riêng: chú thích chỉ tồn tại trong phiên này.',
        'Local file: annotations are kept in memory for this session only.',
      )
    : t(
        'Lưu trên trình duyệt này, tối đa 250 dấu cho mỗi bộ ảnh. Không ghi thông tin định danh.',
        'Up to 250 marks per study in this browser. Do not enter identifying details.',
      )
  if (modal === 'note' && pending)
    return (
      <Modal title={t('Ghi chú trên lát cắt', 'Slice note')} small>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!text.trim()) return
            updateMarks(get().marks.concat({ ...pending, text: text.trim() }))
            close()
          }}
        >
          <label htmlFor="note-text">{t('Nội dung', 'Text')}</label>
          <input
            id="note-text"
            className="entry"
            value={text}
            autoFocus
            maxLength={72}
            onChange={(e) => set(e.target.value)}
          />
          <p className="notice">{info}</p>
          <div className="dialog-actions">
            <Button label={t('Hủy', 'Cancel')} onClick={close}>
              {t('Hủy', 'Cancel')}
            </Button>
            <Button
              type="submit"
              className="primary"
              label={t('Lưu ghi chú', 'Save note')}
              disabled={!text.trim()}
              icon={Check}
            >
              {t('Lưu ghi chú', 'Save note')}
            </Button>
          </div>
        </form>
      </Modal>
    )
  const names = {
    hu: t('Đo điểm', 'Probe'),
    measure: t('Khoảng cách', 'Distance'),
    arrow: t('Mũi tên', 'Arrow'),
    note: t('Ghi chú', 'Note'),
  }
  return (
    <Modal title={t('Chú thích', 'Annotations')} small>
      <p className="notice">{info}</p>
      {!marks.length && <p className="empty">{t('Chưa có chú thích.', 'No annotations yet.')}</p>}
      {marks.map((m, i) => {
        const [id, axis, u, v, slice] = m.key.split(':')
        const name = m.text || (m.kind === 'measure' ? distance(m.a, m.b).toFixed(1) + ' mm' : names[m.kind])
        return (
          <div className="mark-row" key={i}>
            <button onClick={() => locateMark(m)} title={t('Mở lát đã đánh dấu', 'Locate mark')}>
              <LocateFixed size={16} />
              <span>
                {name}
                <small>
                  {id === get().referenceVolume?.key ? t('Tham chiếu · ', 'Reference · ') : ''}
                  {axNames[axis as Axis][lang]} · {+slice + 1}{' '}
                  {Number(u) || Number(v) ? ' · U ' + u + '° V ' + v + '°' : ''}
                </small>
              </span>
            </button>
            <Button
              icon={Trash2}
              label={t('Xóa: ', 'Delete: ') + name}
              onClick={() => updateMarks(marks.filter((_, j) => i !== j))}
            />
          </div>
        )
      })}
    </Modal>
  )
}
