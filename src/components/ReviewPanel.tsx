import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Check, ChevronLeft, ChevronRight, Download, LocateFixed, ListTodo } from 'lucide-react'
import { axNames, base, structuresFor } from '../lib/catalog'
import {
  entries,
  sections,
  maxComment,
  blank,
  verdicts,
  totals,
  nextPending,
  feedbackFile,
  reviewChoices,
} from '../lib/faculty'
import type { ReviewEntry, Verdict } from '../lib/faculty'
import { downloadBlob } from '../lib/references'
import { change, useStudy, useText } from '../stores/study'
import { placeReviewAnchor, visitReview, writeFeedback } from '../stores/faculty'
import { Notes, Sources } from './SourcesPanel'
import { Button } from './ui'

function ReviewText({ entry: e }: { entry: ReviewEntry }) {
  const t = useText(),
    lang = useStudy((s) => s.lang)
  const items = structuresFor(e.dataset.id)
  const label = (id: number) => items.find((i) => i.id === id)?.[lang]
  const { question, step, preset, note } = e
  return (
    <div className="article">
      <h1>{question ? t('Đây là cấu trúc nào?', 'Which structure is this?') : e.title[lang]}</h1>
      {question && e.item && (
        <>
          <p>
            {t(
              'Xác định cấu trúc có viền màu trên lát cắt.',
              'Identify the outlined structure on the slice.',
            )}
            <Notes ids={e.referenceId} />
          </p>
          <ol className="review-options">
            {reviewChoices(question).map((id) => (
              <li key={id} className={id === question.answer ? 'right-answer' : ''}>
                {label(id)}
                {id === question.answer && (
                  <Check aria-label={t('Đáp án đúng', 'Correct answer')} size={16} />
                )}
              </li>
            ))}
          </ol>
          <p>
            {t('Đáp án', 'Answer')}: <strong>{e.item[lang]}</strong>. {e.item.description[lang]}
            <Notes ids={e.referenceId.slice(0, 2)} />
          </p>
          <p className="review-hint">
            {t(
              'Thứ tự lựa chọn được trộn khi học. Phiếu này không ghi điểm.',
              'Choices shuffle during study. This panel does not record a score.',
            )}
          </p>
        </>
      )}
      {step && (
        <>
          <div className="term">
            {e.projection === undefined
              ? axNames[e.axis!][lang] + ' · ' + e.window
              : 'DRR ' + e.projection + '°'}
            {' · '}
            {label(e.anchor)}
          </div>
          <p>
            {step.instruction[lang]}
            <Notes ids={e.referenceId} />
          </p>
          <p className="review-hint">{step.section}</p>
        </>
      )}
      {preset && (
        <>
          <p>
            <span className="num">
              W {preset.width} · L {preset.level}
            </span>
            <Notes ids={e.referenceId} />
          </p>
          <p className="review-hint">
            {preset.id === 'brain'
              ? t(
                  'Chỉ đối chiếu trị số W/L. Chưa có CT não trong atlas. Ảnh nền là CT ngực, không phải CT não.',
                  'Check the W/L values only. There is no brain CT in this atlas. The background is chest CT, not brain CT.',
                )
              : t(
                  'Đây là ví dụ về cửa sổ hiển thị, không phải thiết lập bắt buộc.',
                  'This is a display example, not a required setting.',
                )}
          </p>
        </>
      )}
      {note && (
        <>
          <p>
            {note[lang]}
            <Notes ids={e.referenceId} />
          </p>
          {['dicom', 'rle', 'alignment', 'nifti'].includes(note.id) && (
            <p className="review-hint">
              {t(
                'Phần này mô tả bộ đọc tệp. Hình bên cạnh thuộc atlas, không phải tệp riêng.',
                'This note describes the file reader. The image is from the atlas, not a private file.',
              )}
            </p>
          )}
        </>
      )}
      <Sources ids={e.referenceId} item={e.item} />
    </div>
  )
}

export default function ReviewPanel({ entry, children }: { entry: ReviewEntry; children: ReactNode }) {
  const t = useText(),
    lang = useStudy((s) => s.lang)
  const notes = useStudy((s) => s.facultyNotes)!
  const missed = useStudy((s) => s.unsavedReviews.length)
  const waiting = useStudy((s) => s.reviewPending)
  const selection = useStudy((s) => s.selected)
  const ready = useStudy(
    (s) => s.ready && s.volume?.quality === 'full' && !s.reviewPending && (!entry.lesson || s.caseReady),
  )
  const anchor = useRef<HTMLDivElement>(null)
  const section = sections.find((section) => section.list.includes(entry))!
  const n = entries.indexOf(entry)
  const value = notes[entry.key] ?? blank
  const count = totals(notes)
  const next = nextPending(notes, n)
  useLayoutEffect(() => {
    anchor.current?.closest('.info-scroll')?.scrollTo(0, 0)
  }, [entry])
  function download() {
    const url = new URL(base, location.origin).href
    const text = feedbackFile(notes, url, lang)
    downloadBlob(new Blob([text], { type: 'text/markdown;charset=utf-8' }), 'AnatoSlice-review.md')
  }
  return (
    <div ref={anchor} className="faculty" data-entry={entry.key} data-placed={ready ? 'yes' : 'no'}>
      <div className="review-picker">
        <select
          aria-label={t('Nhóm rà soát', 'Review section')}
          id="review-group"
          value={section.start}
          onChange={(ev) => visitReview(entries[Number(ev.target.value)])}
        >
          {sections.map((g) => (
            <option key={g.start} value={g.start}>
              {g.label[lang]} ({g.list.length})
            </option>
          ))}
        </select>
        <div className="review-nav">
          <Button
            label={t('Mục trước', 'Previous item')}
            id="review-prev"
            icon={ChevronLeft}
            disabled={!n}
            onClick={() => visitReview(entries[n - 1])}
          />
          <select
            aria-label={t('Mục đang rà soát', 'Review item')}
            id="review-entry"
            value={entry.key}
            onChange={(ev) => visitReview(section.list.find((e) => e.key === ev.target.value))}
          >
            {section.list.map((e, i) => {
              const status = notes[e.key]?.status ?? 'pending'
              return (
                <option key={e.key} value={e.key}>
                  {i + 1}. {e.title[lang]}
                  {status === 'pending' ? '' : ' · ' + verdicts[status][lang]}
                </option>
              )
            })}
          </select>
          <Button
            label={t('Mục tiếp theo', 'Next item')}
            id="review-next"
            icon={ChevronRight}
            disabled={n === entries.length - 1}
            onClick={() => visitReview(entries[n + 1])}
          />
        </div>
        <div className="review-links">
          <Button
            icon={LocateFixed}
            size={16}
            label={t('Trở lại lát mốc', 'Return to anchor')}
            id="review-locate"
            disabled={!ready}
            onClick={() => {
              placeReviewAnchor()
              if (innerWidth <= 960) change({ right: false })
            }}
          >
            {t('Về mốc', 'Locate')}
          </Button>
          <Button
            id="review-skip"
            icon={ListTodo}
            size={16}
            label={t('Đến mục chưa duyệt tiếp theo', 'Next pending item')}
            disabled={!next || next === entry}
            onClick={() => visitReview(next)}
          >
            {t('Chưa duyệt', 'Pending')} {count.pending}
          </Button>
        </div>
      </div>
      {waiting ? (
        <p className="review-loading" role="status">
          {t('Đang đợi ảnh đủ độ phân giải.', 'Waiting for the full-resolution study.')}
        </p>
      ) : (
        children || <ReviewText entry={entry} />
      )}
      <div className="review-fields">
        {ready && selection !== entry.anchor && (
          <p role="status">
            {t(
              'Bạn đã đổi vùng chọn. Nhận xét vẫn gắn với mục: ',
              'Selection changed. Feedback stays with: ',
            )}
            {entry.title[lang]}
          </p>
        )}
        <div className="review-verdicts" role="group" aria-label={t('Đánh giá', 'Verdict')}>
          {(Object.keys(verdicts) as Verdict[]).map((k) => (
            <Button
              key={k}
              id={'review-' + k}
              label={verdicts[k][lang]}
              disabled={!ready}
              active={value.status === k}
              onClick={() => writeFeedback({ status: k })}
            >
              {verdicts[k][lang]}
            </Button>
          ))}
        </div>
        <label htmlFor="review-comment">{t('Nhận xét', 'Feedback')}</label>
        <textarea
          id="review-comment"
          rows={3}
          maxLength={maxComment}
          disabled={!ready}
          value={value.comment}
          placeholder={t(
            'Ghi đề xuất sửa, trang hoặc mục cần đối chiếu',
            'Suggest a correction, page or section to check',
          )}
          onChange={(ev) => writeFeedback({ comment: ev.currentTarget.value })}
        />
        {missed ? (
          <p className="review-error" role="alert">
            {t(
              'Chưa lưu được ' + missed + ' mục. Hãy xuất nhận xét trước khi đóng trang.',
              missed + ' unsaved items. Export before leaving.',
            )}
          </p>
        ) : (
          <p>
            {t(
              'Chỉ lưu trên trình duyệt này. Không ghi thông tin bệnh nhân.',
              'Saved in this browser only. Do not enter patient information.',
            )}
          </p>
        )}
        <Button
          icon={Download}
          size={16}
          label={t('Xuất toàn bộ nhận xét', 'Export all feedback')}
          id="review-export"
          onClick={download}
        >
          {t('Xuất nhận xét', 'Export feedback')} · Markdown
        </Button>
      </div>
    </div>
  )
}
