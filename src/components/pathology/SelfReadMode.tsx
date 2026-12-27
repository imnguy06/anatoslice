import { ArrowRight, Check, MapPin, LocateFixed, RotateCcw } from 'lucide-react'
import { get, useStudy, useText, change, isBlind } from '../../stores/study'
import { beginReading, openDisease, submitReading, showTarget } from '../../stores/pathology'
import { diseases, levels, modalities, studyTypes, type Disease } from '../../lib/pathology'
import { Button } from '../ui'
import { Notes } from '../SourcesPanel'

export function ReviewScore() {
  const t = useText(),
    review = useStudy((s) => s.readProgress)
  const all = diseases.map((c) => review[c.id]).filter(Boolean)
  const correct = all.reduce((sum, x) => sum + x.hits, 0),
    trials = all.reduce((sum, x) => sum + x.trials, 0)
  return (
    <span className="read-score">
      {t('Đúng', 'Correct')}{' '}
      <b className="num">
        {correct}/{trials}
      </b>
    </span>
  )
}
export default function SelfReadMode({ c }: { c: Disease }) {
  const lang = useStudy((s) => s.lang),
    t = useText(),
    blind = useStudy(isBlind)
  const choices = useStudy((s) => s.readChoices),
    choice = useStudy((s) => s.readChoice),
    pin = useStudy((s) => s.readPin)
  const hit = useStudy((s) => s.caseAttempt === 'hit'),
    progress = useStudy((s) => s.readProgress)
  const full = useStudy((s) => s.volume?.quality === 'full'),
    saved = useStudy((s) => s.readSaved)
  const alternatives = [c.name, ...c.distractors]
  const correct = hit && choice === 0
  const wrong = diseases.some((d) => progress[d.id]?.streak === 0)
  const date = progress[c.id]?.due
  const next = date
    ? new Date(date).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    : ''
  if (!blind)
    return (
      <section className="read-result" aria-live="polite">
        <div className="line-title">
          <h3>{correct ? t('Chính xác', 'Correct') : t('Cần ôn lại', 'Review needed')}</h3>
          <ReviewScore />
        </div>
        <p className="read-point-result">
          {t('Vị trí', 'Location')}:{' '}
          {hit ? t('đúng vùng', 'inside target') : t('ngoài vùng', 'outside target')} ·{' '}
          {t('Chẩn đoán', 'Diagnosis')}: {choice === 0 ? t('đúng', 'correct') : t('chưa đúng', 'incorrect')}
        </p>
        <p>
          {t('Bạn chọn', 'You chose')}: {alternatives[choice]?.[lang]}.
        </p>
        <p>
          <b>
            {t('Đáp án', 'Answer')}: {c.name[lang]}
          </b>
          <Notes ids={[c.sourceId]} />
        </p>
        <p>
          {c.signs[lang]}
          <Notes ids={c.signs.referenceId} />
        </p>
        <div className="read-actions">
          <Button
            icon={MapPin}
            label={t('Điểm bạn chọn', 'Your mark')}
            onClick={() => {
              if (pin && !c.image) get().move(pin)
              change({ pan: [0, 0], zoom: 1, max: '', ...(innerWidth <= 960 ? { right: false } : {}) })
            }}
          >
            {t('Điểm của bạn', 'Your mark')}
          </Button>
          <Button
            icon={LocateFixed}
            label={t('Vùng đáp án', 'Target region')}
            onClick={() => {
              showTarget()
              if (innerWidth <= 960) change({ right: false })
            }}
          >
            {t('Vùng đúng', 'Target')}
          </Button>
        </div>
        <p className="read-reminder">
          {t('Lần ôn tới', 'Next review')}: {next}
        </p>
        {!saved && (
          <p role="alert">
            {t('Không lưu được tiến độ ngoài phiên này.', 'Progress could not be saved beyond this session.')}
          </p>
        )}
        <div className="read-actions">
          {wrong && (
            <Button
              icon={RotateCcw}
              id="retry-wrong"
              label={t('Ôn ca sai', 'Review misses')}
              onClick={() => beginReading(true)}
            >
              {t('Ôn ca sai', 'Review misses')}
            </Button>
          )}
          <Button
            icon={ArrowRight}
            id="read-next"
            className="primary"
            label={t('Ca tiếp theo', 'Next case')}
            onClick={() => beginReading()}
          >
            {t('Ca tiếp', 'Next case')}
          </Button>
        </div>
        <button className="path-inline" onClick={() => void openDisease(c.id)}>
          {t('Xem bài học', 'Study this case')}
        </button>
      </section>
    )

  return (
    <section className="read-question">
      <div className="line-title">
        <span>
          {modalities[c.modality][lang]} · {levels[c.difficulty][lang]}
        </span>
        <ReviewScore />
      </div>
      <h1>{t('Bạn thấy bất thường ở đâu?', 'Where is the abnormality?')}</h1>
      <p>
        {c.image
          ? t(
              'Chạm vào vùng nghi ngờ trên ảnh. Tọa độ được chấm theo vùng minh họa, không phải phép đo.',
              'Tap the suspicious area. Scoring uses an illustrative region, not a measurement.',
            )
          : t(
              'Cuộn lát rồi chọn một điểm trên phim. Điểm đánh dấu được giữ khi đổi lát.',
              'Scroll and pick one point on the scan. Your mark is kept as you change slices.',
            )}
      </p>
      <div className="read-location">
        <MapPin size={15} />
        <span role="status">
          {pin ? t('Đã đánh dấu', 'Point marked') : t('Chưa đánh dấu', 'No point yet')}
        </span>
        {pin ? (
          <button
            className="path-inline"
            onClick={() => change({ readPin: undefined, tool: 'select', showCross: false })}
          >
            {t('Bỏ điểm', 'Clear')}
          </button>
        ) : (
          <button
            className="path-inline"
            onClick={() => change({ tool: 'select', ...(innerWidth <= 960 ? { right: false } : {}) })}
          >
            {t('Về phim', 'View scan')}
          </button>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submitReading()
        }}
      >
        <fieldset>
          <legend>{t('Chọn chẩn đoán', 'Choose a diagnosis')}</legend>
          {choices.map((index, i) => (
            <label key={index} className={'diagnosis-choice' + (index === choice ? ' chosen' : '')}>
              <input
                type="radio"
                name="diagnosis"
                checked={choice === index}
                onChange={() => change({ readChoice: index })}
              />
              <span>
                {'ABCD'[i]}. {alternatives[index][lang]}
              </span>
            </label>
          ))}
        </fieldset>
        <Button
          type="submit"
          icon={Check}
          id="read-submit"
          className="primary"
          label={t('Xem đáp án', 'Check answer')}
          disabled={!full || !pin || choice < 0}
        >
          {t('Xem đáp án', 'Check answer')}
        </Button>
      </form>
      <small>
        {studyTypes[c.dataType][lang]} ·{' '}
        {t('Chỉ tính đúng khi khớp cả vị trí và chẩn đoán.', 'Both location and diagnosis must match.')}
      </small>
    </section>
  )
}
