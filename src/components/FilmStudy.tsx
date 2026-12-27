import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Clock3, Crosshair, LocateFixed, RotateCcw } from 'lucide-react'
import { acceptsGuess } from '../lib/drills'
import { filmQueue, scoreRay, type FilmRun, type FilmView } from '../lib/filmStudy'
import { checklist, loadStored, saveStored, type Review } from '../lib/learning'
import { clearFilmPick, filmScope, startFilmQuiz, useFilm } from '../stores/film'
import { change, get, useStudy, useText, shownames } from '../stores/study'
import { switchMode } from '../stores/modes'
import { Notes, Sources } from './SourcesPanel'
import { Button } from './ui'

export function FilmGuide({ view, children }: { view: FilmView; children: ReactNode }) {
  const t = useText()
  const ds = useStudy((s) => s.dataset.id)
  const lang = useStudy((s) => s.lang)
  const selected = useStudy((s) => s.selected)
  const visible = useStudy(shownames)
  const steps = checklist.filter((item) => item.dataset === ds && item.projection === view.angle)
  if (!view.labels.length)
    return (
      <div className="article">
        <h1>{t('Hình chiếu tự do', 'Free projection')}</h1>
        <p>
          {t(
            'Chọn Thẳng hoặc Nghiêng 90° để xem các mốc chiếu mô phỏng đã chọn cho tư thế đó.',
            'Choose Frontal or Lateral 90° for the simulated landmarks selected for that view.',
          )}
        </p>
      </div>
    )
  return (
    <>
      <div className="article film-guide">
        <div className="group-name">
          DRR · {view.angle}° · {t('Mốc chiếu mô phỏng', 'Simulated landmarks')}
        </div>
        {visible && steps.length > 0 && (
          <>
            <h3>{t('Dấu hiệu cần nhìn ở tư thế này', 'What to look for in this view')}</h3>
            {steps.map((step) => (
              <div className="look-for" key={step.id}>
                <button
                  data-film-step={step.id}
                  onClick={() => {
                    get().focus(step.anchor)
                    change({ projectionOutline: true, layer: 'outline', showCross: true })
                    if (innerWidth <= 960) change({ right: false })
                  }}
                >
                  <LocateFixed size={15} />
                  {step.title[lang]}
                </button>
                <p>
                  {step.instruction[lang]} <Notes ids={step.referenceId} />
                </p>
              </div>
            ))}
          </>
        )}
        {!!view.practice.length && (
          <Button
            label={t('Luyện đọc hình chiếu', 'Practice reading a projection')}
            id="practice-film"
            icon={Crosshair}
            onClick={startFilmQuiz}
          >
            {t('Luyện đọc hình chiếu', 'Practice on this view')}
          </Button>
        )}
        {!visible && (
          <Button label={t('Hiện nhãn', 'Reveal')} onClick={() => change({ labels: true })}>
            {t('Hiện nhãn', 'Reveal')}
          </Button>
        )}
      </div>
      {visible && view.labels.includes(selected) && children}
    </>
  )
}

type Kind = 'ask' | 'self' | 'exam'
export function FilmPractice({ view }: { view: FilmView }) {
  const t = useText()
  const [kind, select] = useState<Kind>('ask')
  const modes = [
    ['ask', t('Hỏi tôi', 'Ask me')],
    ['self', t('Tự đọc', 'Self-read')],
    ['exam', t('Thi', 'Exam')],
  ] as const
  return (
    <>
      <div className="tree-switch drill-tabs">
        {modes.map(([key, title]) => (
          <button
            key={key}
            id={'film-' + key}
            aria-pressed={kind === key}
            onClick={() => {
              if (key !== kind) {
                clearFilmPick()
                select(key)
              }
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <FilmRound key={kind} kind={kind} view={view} />
      <button className="drill-return" id="film-back" onClick={() => switchMode('explore')}>
        {t('Trở về hình chiếu', 'Back to projection')}
      </button>
    </>
  )
}

function FilmRound({ view, kind }: { view: FilmView; kind: Kind }) {
  const t = useText()
  const items = useStudy((s) => s.items)
  const lang = useStudy((s) => s.lang)
  const answered = useStudy((s) => s.answered)
  const pin = useFilm((s) => s.pin)
  const storage = 'drr.review.' + useStudy(filmScope)
  const [review, update] = useState<Review>(() => loadStored(storage, {}))
  const [saved, save] = useState(true)
  const [guess, type] = useState('')
  const [summary, showSummary] = useState(false)
  const exam = kind === 'exam',
    self = kind === 'self'
  const [run, set] = useState<FilmRun>(() => ({
    targets: kind === 'ask' ? filmQueue(view, review, Date.now(), 'ask') : [],
    hits: [],
  }))
  const [now, tick] = useState(Date.now)
  const count = run.targets.length
  const finished = count > 0 && run.hits.length === count && (exam || summary)
  const waiting = exam && !count
  const missed = view.practice.filter((id) => review[id]?.streak === 0)
  const current = run.hits.length - Number(answered && !exam)
  const target = items.find((s) => s.id === run.targets[current])
  const marked = items.filter((s) => pin?.ids.includes(s.id))
  const guessed = marked.find((s) => acceptsGuess(s, guess))
  const title = self
    ? t('Hiện đáp án', 'Reveal answer')
    : exam
      ? t('Ghi nhận', 'Submit')
      : t('Chấm điểm', 'Check answer')
  const busy = useRef(false)
  useLayoutEffect(() => {
    busy.current = false
  }, [run])

  const start = (retry = false) => {
    clearFilmPick()
    showSummary(false)
    const time = Date.now()
    const targets = filmQueue(view, review, time, retry ? 'missed' : exam ? 'exam' : 'ask')
    set({ targets, hits: [], until: exam ? time + targets.length * 30000 : undefined })
    tick(time)
  }
  const submit = (time: number) => {
    if (busy.current || answered || finished || waiting || (!pin && (!run.until || time < run.until))) return
    if (self) {
      change({ answered: true, selected: guessed?.id ?? marked[0]?.id ?? 0, right: true })
      return
    }
    busy.current = true
    const scored = scoreRay(run, review, time, pin)
    update(scored.review)
    save(saveStored(storage, scored.review))
    set(scored.run)
    if (exam) {
      clearFilmPick()
      if (scored.run.hits.length === count) change({ right: true })
    } else change({ answered: true, selected: target?.id ?? 0, right: true })
  }
  useEffect(() => {
    if (!run.until || finished) return
    const id = window.setInterval(() => {
      const time = Date.now()
      tick(time)
      if (time >= run.until!) submit(time)
    }, 300)
    return () => clearInterval(id)
  }, [run, finished, pin])
  const next = () => {
    if (count && run.hits.length === count) showSummary(true)
    clearFilmPick()
    type('')
    change({ right: true })
  }
  const names = marked.map((s) => s[lang]).join(' · ')
  const correct = self ? !!guessed : run.hits[current]
  const clues = self ? marked : target ? [target] : []
  return (
    <div className="article quiz spot" data-film-practice={kind}>
      <div className="row-between">
        <span className="group-name">DRR · {view.angle}°</span>
        {run.until && !finished && (
          <span className="clock num">
            <Clock3 size={15} />
            {Math.max(0, Math.ceil((run.until - now) / 1000))} s
          </span>
        )}
      </div>
      {waiting ? (
        <>
          <h1>{t('Thi trên hình chiếu', 'Projection exam')}</h1>
          <p>
            {Math.min(view.practice.length, 10)}{' '}
            {t(
              'câu ngẫu nhiên, 30 giây mỗi câu. Chấm khi kết thúc.',
              'random prompts, 30 seconds each. Answers appear at the end.',
            )}
          </p>
          <Button id="film-start" className="primary" label={t('Bắt đầu', 'Start')} onClick={() => start()}>
            {t('Bắt đầu', 'Start')}
          </Button>
        </>
      ) : finished ? (
        <>
          <h1 role="status" id="film-score">
            {run.hits.filter(Boolean).length} / {count} {t('câu đúng', 'correct')}
          </h1>
          <p>
            {t(
              'Chọn tên để đối chiếu đường viền. Câu sai được hẹn lại sau 10 phút.',
              'Select a name to review its outline. Missed targets are due in 10 minutes.',
            )}
          </p>
          {run.targets.map((id, i) => {
            const name = items.find((s) => s.id === id)![lang]
            return (
              <Button
                key={id}
                label={name}
                onClick={() => {
                  useFilm.setState({ pin: undefined })
                  change({ selected: id, answered: true, right: innerWidth > 960 })
                }}
              >
                {run.hits[i] ? t('Đúng', 'Hit') : t('Sai', 'Miss')} · {name}
              </Button>
            )
          })}
          <Button icon={RotateCcw} label={t('Làm lại', 'Restart')} onClick={() => start()}>
            {t('Làm lại', 'Restart')}
          </Button>
        </>
      ) : (
        <>
          {!self && (
            <div className="minor">
              {t('Câu', 'Question')} {current + 1}/{count}
            </div>
          )}
          <h1 className="ask-target">
            {self ? t('Tự đọc hình chiếu', 'Self-read the projection') : target?.[lang]}
          </h1>
          {!answered ? (
            <>
              <p>
                {self
                  ? t(
                      'Chọn một điểm. Đoán một tên trên tia hoặc để trống để xem tất cả mốc đã gắn nhãn.',
                      'Pick a ray. Guess one name or leave blank to see all labelled landmarks.',
                    )
                  : t(
                      'Đặt điểm sao cho tia chiếu đi qua mốc được hỏi.',
                      'Pick a ray that crosses the requested landmark.',
                    )}
              </p>
              {self && (
                <label className="guess-label">
                  {t('Tên Việt, Anh hoặc Latin', 'Vietnamese, English or Latin')}
                  <input
                    className="entry"
                    id="film-guess"
                    maxLength={100}
                    value={guess}
                    onChange={(e) => type(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submit(Date.now())
                    }}
                  />
                </label>
              )}
              <div className="pin-status" role="status">
                <Crosshair size={16} />
                {pin
                  ? t('Đã đặt điểm. Có thể chọn lại.', 'Point placed. Click to move it.')
                  : t('Bấm vào hình chiếu.', 'Click the projection.')}
              </div>
              <Button
                className="pick-on-film"
                label={t('Chọn trên phim', 'Pick on image')}
                onClick={() => change({ right: false })}
              >
                {t('Chọn trên phim', 'Pick on image')}
              </Button>
              <Button
                disabled={!pin}
                id="film-grade"
                className="primary"
                label={title}
                onClick={() => submit(Date.now())}
              >
                {title}
              </Button>
            </>
          ) : (
            <>
              <div className="response" role="status">
                <strong>
                  {self && (!marked.length || !guess.trim())
                    ? t('Đáp án', 'Answer')
                    : correct
                      ? t('Chính xác', 'Correct')
                      : t('Chưa đúng', 'Not quite')}
                </strong>
                <p>
                  {t('Trên tia đã chọn: ', 'Selected ray: ')}
                  {names || t('Không có mốc đã gắn nhãn.', 'No labelled landmark.')}
                </p>
                {clues.map((s) => (
                  <div className="look-for" key={s.id}>
                    <button onClick={() => change({ selected: s.id, right: innerWidth > 960 })}>
                      <LocateFixed size={14} />
                      {s[lang]}
                    </button>
                    <p>{s.latin}</p>
                    <Sources ids={s.referenceId} item={s} />
                  </div>
                ))}
              </div>
              <Button id="film-next" icon={ArrowRight} label={t('Tiếp tục', 'Continue')} onClick={next}>
                {self
                  ? t('Chọn điểm khác', 'Try another point')
                  : run.hits.length === count
                    ? t('Kết quả', 'Results')
                    : t('Câu tiếp', 'Next question')}
              </Button>
            </>
          )}
        </>
      )}
      {(finished || waiting) && missed.length > 0 && (
        <Button label={t('Ôn câu sai', 'Review misses')} onClick={() => start(true)}>
          {t('Ôn câu sai', 'Review misses')} · {missed.length}
        </Button>
      )}
      {!saved && <p role="alert">{t('Không lưu được tiến độ.', 'Progress could not be saved.')}</p>}
      <p className="minor">
        {t(
          'Mốc chiếu mô phỏng. Một tia có thể qua nhiều cấu trúc. Không xác định độ sâu.',
          'Simulated landmarks. A ray can cross several structures. Depth is not assessed.',
        )}{' '}
        <Notes ids={['drr']} />
      </p>
    </div>
  )
}
