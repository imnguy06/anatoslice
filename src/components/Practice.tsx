import { useEffect, useMemo, useLayoutEffect, useState, type ReactNode } from 'react'
import { ArrowRight, Check, Clock3, Crosshair, History, MapPin, RotateCcw, X } from 'lucide-react'
import { change, get, useStudy, useText } from '../stores/study'
import { gradeExam, locateQuestion, openExam, recordAttempt, selectDrill, storedExam } from '../stores/drills'
import { examResults, acceptsGuess, quizById, newExam, type Exam } from '../lib/drills'
import { questions, deck, loadStored, type Review, type Question } from '../lib/learning'
import { datasets, allStructures, type Structure } from '../lib/catalog'
import { labelAt } from '../lib/volume'
import { Notes, Sources } from './SourcesPanel'
import { Button } from './ui'

export default function Practice({ children }: { children: ReactNode }) {
  const t = useText(),
    kind = useStudy((s) => s.drill)
  const ask = kind === 'name' || kind === 'locate'
  return (
    <>
      <div className="tree-switch drill-tabs">
        <button
          id="ask"
          aria-pressed={ask}
          onClick={() => {
            if (!ask) selectDrill('name')
          }}
        >
          {t('Hỏi tôi', 'Ask me')}
        </button>
        <button
          id="self"
          aria-pressed={kind === 'self'}
          onClick={() => {
            if (kind !== 'self') selectDrill('self')
          }}
        >
          {t('Tự đọc', 'Self-read')}
        </button>
        <button
          id="exam"
          aria-pressed={kind === 'exam'}
          onClick={() => {
            if (kind !== 'exam') selectDrill('exam')
          }}
        >
          {t('Thi', 'Exam')}
        </button>
      </div>
      {ask && (
        <div className="ask-tools segmented">
          <Button
            label={t('Gọi tên', 'Name it')}
            id="ask-name"
            active={kind === 'name'}
            onClick={() => {
              if (kind !== 'name') selectDrill('name')
            }}
          >
            {t('Gọi tên', 'Name it')}
          </Button>
          <Button
            label={t('Chỉ vị trí', 'Locate it')}
            id="ask-locate"
            active={kind === 'locate'}
            onClick={() => {
              if (kind !== 'locate') selectDrill('locate')
            }}
          >
            {t('Chỉ vị trí', 'Locate it')}
          </Button>
        </div>
      )}
      {kind === 'name' ? (
        children
      ) : kind === 'self' ? (
        <SelfRead />
      ) : kind === 'locate' ? (
        <PointDrill />
      ) : (
        <ExamPanel />
      )}
    </>
  )
}

function PickControl({
  action,
  title,
  disabled = false,
}: {
  action: () => void
  title: string
  disabled?: boolean
}) {
  const t = useText(),
    pin = useStudy((s) => s.quizPin)
  return (
    <>
      <div className="pin-status" role="status">
        <MapPin size={15} />
        {pin
          ? t('Đã đặt điểm. Có thể chọn lại.', 'Point placed. Click to move it.')
          : t('Bấm vào vị trí trên phim.', 'Click a point on the image.')}
      </div>
      <Button
        label={t('Chọn trên phim', 'Pick on image')}
        icon={Crosshair}
        className="pick-on-film"
        onClick={() => change({ right: false, tool: 'select' })}
      >
        {t('Chọn trên phim', 'Pick on image')}
      </Button>
      <Button label={title} id="grade-point" className="primary" disabled={disabled || !pin} onClick={action}>
        {title}
      </Button>
    </>
  )
}

function Explanation({
  target,
  correct,
  due,
  saved = true,
}: {
  target: Structure
  correct?: boolean
  due?: number
  saved?: boolean
}) {
  const t = useText(),
    lang = useStudy((s) => s.lang)
  return (
    <div className="response" role="status">
      <strong>
        {correct === undefined
          ? t('Đáp án', 'Answer')
          : correct
            ? t('Chính xác', 'Correct')
            : t('Chưa đúng', 'Not quite')}
        : {target[lang]}
      </strong>
      <p>
        {target[lang === 'vi' ? 'en' : 'vi']} · {target.latin}
      </p>
      <p>
        {target.description[lang]}
        <Notes ids={target.referenceId} />
      </p>
      {due && (
        <p className="schedule">
          {t('Ôn lại', 'Review')} ·{' '}
          {new Date(due).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </p>
      )}
      {!saved && <p role="alert">{t('Không lưu được tiến độ.', 'Progress not saved.')}</p>}
      <Sources ids={target.referenceId} item={target} />
    </div>
  )
}

function SelfRead() {
  const t = useText(),
    answered = useStudy((s) => s.answered)
  const [guess, setGuess] = useState('')
  const [response, respond] = useState<{
    target?: Structure
    correct?: boolean
    due?: number
    saved?: boolean
  }>({})
  const reveal = () => {
    const s = get()
    if (!s.volume || !s.quizPin || s.answered) return
    const id = labelAt(s.volume, s.quizPin)
    const target = s.items.find((item) => item.id === id)
    const q = questions.find((q) => q.dataset === s.dataset.id && q.answer === id)
    const correct = target && guess.trim() ? acceptsGuess(target, guess) : undefined
    const record = q && correct !== undefined ? recordAttempt(q, correct) : undefined
    respond({ target, correct, due: record?.entry.due, saved: record?.saved })
    change({
      answered: true,
      point: s.quizPin,
      selected: target?.id ?? 0,
      hidden: [],
      exclude: [],
      showCross: true,
      showMarker: true,
      labels: true,
      hovered: 0,
      quizPin: undefined,
      max: '',
      focusTick: s.focusTick + 1,
    })
  }
  return (
    <div className="article quiz spot" data-practice="self">
      <h1>{t('Tự đọc lát cắt', 'Read the slice')}</h1>
      {!answered ? (
        <>
          <p>
            {t(
              'Chọn một điểm chưa có gợi ý. Nhập tên để chấm điểm hoặc để trống nếu chỉ muốn xem đáp án.',
              'Choose a point unaided. Enter a name to score, or leave blank to reveal only.',
            )}
          </p>
          <label className="guess-label" htmlFor="guess">
            {t('Tên Việt, Latin hoặc Anh', 'Vietnamese, Latin or English')}
          </label>
          <input
            className="entry"
            value={guess}
            id="guess"
            maxLength={100}
            onChange={(e) => setGuess(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') reveal()
            }}
          />
          <p className="minor">
            {t(
              'Đối chiếu tên trong atlas, không phân biệt hoa thường và dấu. Không nhập thông tin bệnh nhân.',
              'Matches atlas names without accents or case. Do not enter patient information.',
            )}
          </p>
          <PickControl action={reveal} title={t('Hiện đáp án', 'Reveal answer')} />
        </>
      ) : (
        <>
          {guess.trim() && (
            <p>
              {t('Bạn đoán: ', 'Your guess: ')}
              {guess}
            </p>
          )}
          {response.target ? (
            <Explanation {...response} target={response.target} />
          ) : (
            <p role="status">
              {t('Điểm này chưa có nhãn. Không tính điểm.', 'This point has no label. Not scored.')}
            </p>
          )}
          <Button
            icon={RotateCcw}
            label={t('Chọn điểm khác', 'Try another point')}
            className="primary"
            id="another-point"
            onClick={() => {
              setGuess('')
              respond({})
              selectDrill('self')
            }}
          >
            {t('Chọn điểm khác', 'Try another point')}
          </Button>
        </>
      )}
    </div>
  )
}

function PointDrill() {
  const t = useText(),
    lang = useStudy((s) => s.lang),
    items = useStudy((s) => s.items),
    d = useStudy((s) => s.dataset)
  const [queue, start] = useState(() =>
    deck(
      questions.filter((q) => q.dataset === d.id),
      loadStored<Review>('review', {}),
      Date.now(),
    ),
  )
  const [index, next] = useState(0),
    [score, grade] = useState(0)
  const [reply, setReply] = useState<{ hit: boolean; picked?: Structure; due: number; saved: boolean }>()
  const q = queue[index]
  const answer = items.find((it) => it.id === q?.answer)
  useLayoutEffect(() => {
    if (q) locateQuestion(q)
  }, [q, queue])
  function submit() {
    const s = get()
    if (!q || !s.quizPin || !s.volume || s.answered) return
    const picked = labelAt(s.volume, s.quizPin)
    const hit = picked === q.answer
    const { entry, saved } = recordAttempt(q, hit)
    setReply({ hit, picked: items.find((row) => row.id === picked), due: entry.due, saved })
    grade(score + Number(hit))
    change({ answered: true, showCross: true, labels: true, max: '' })
    if (hit) change({ point: s.quizPin, selected: picked, showMarker: true, focusTick: s.focusTick + 1 })
    else get().focus(q.answer)
  }
  const repeat = () => {
    start(
      deck(
        questions.filter((q) => q.dataset === d.id),
        loadStored<Review>('review', {}),
        Date.now(),
        true,
      ),
    )
    grade(0)
    next(0)
    setReply(undefined)
  }
  return (
    <div className="article quiz spot" data-practice="locate">
      {q && answer ? (
        <>
          <div className="row-between">
            <span>
              {t('Câu', 'Question')} {index + 1} / {queue.length}
            </span>
            <span className="num">
              {t('Đúng', 'Correct')} {score}
            </span>
          </div>
          <progress
            aria-label={t('Tiến độ', 'Progress')}
            max={queue.length}
            value={index + Number(!!reply)}
          />
          <p>{t('Hãy chỉ vị trí', 'Locate')}</p>
          <h1 className="ask-target">{answer[lang]}</h1>
          {!reply ? (
            <>
              <p>
                {t(
                  'Lát ban đầu cắt qua cấu trúc cần tìm. Chọn điểm trong vùng đó rồi nộp.',
                  'The starting slice intersects the target. Select a point inside it and submit.',
                )}
              </p>
              <Button
                label={t('Về lát ban đầu', 'Return to starting slice')}
                icon={Crosshair}
                className="focus-button"
                onClick={() => locateQuestion(q)}
              >
                {t('Về lát ban đầu', 'Return to starting slice')}
              </Button>
              <PickControl action={submit} title={t('Chấm vị trí', 'Check point')} />
            </>
          ) : (
            <>
              {!reply.hit && (
                <p>
                  {t('Điểm đã chọn: ', 'Your point: ')}
                  {reply.picked?.[lang] ?? t('vùng chưa có nhãn', 'unlabelled area')}
                </p>
              )}
              <Explanation target={answer} correct={reply.hit} due={reply.due} saved={reply.saved} />
              <Button
                label={t('Tiếp theo', 'Next')}
                id="spot-next"
                className="primary"
                icon={ArrowRight}
                onClick={() => {
                  setReply(undefined)
                  next(index + 1)
                }}
              >
                {index === queue.length - 1 ? t('Kết quả', 'Results') : t('Câu tiếp', 'Next question')}
              </Button>
            </>
          )}
        </>
      ) : (
        <>
          <h1>
            {score} / {queue.length} {t('câu đúng', 'correct')}
          </h1>
          <Button label={t('Ôn tiếp', 'Continue')} icon={History} onClick={repeat}>
            {t('Ôn tiếp', 'Continue')}
          </Button>
        </>
      )}
    </div>
  )
}

function Timer({ exam, id }: { exam: Exam; id: string }) {
  const [now, set] = useState(() => Date.now())
  useEffect(() => {
    const tick = () => {
      const stamp = Date.now()
      set(stamp)
      if (stamp >= exam.until) gradeExam(id, true, stamp)
    }
    tick()
    const timer = window.setInterval(tick, 400)
    return () => clearInterval(timer)
  }, [exam, id])
  const seconds = Math.max(0, Math.ceil((exam.until - now) / 1000))
  return (
    <span className="num clock" role="timer">
      <Clock3 size={15} />
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
    </span>
  )
}
function ExamPanel() {
  const t = useText(),
    lang = useStudy((s) => s.lang)
  const e = useStudy((s) => s.exam),
    saved = useStudy((s) => s.examSaved)
  const ds = useStudy((s) => s.dataset)
  const vol = useStudy((s) => s.volume)
  const [scope, scopeTo] = useState<'here' | 'all'>('here')
  const previous = e ? undefined : storedExam()
  const available = useMemo(
    () => questions.filter((q) => scope === 'all' || q.dataset === ds.id),
    [ds, scope],
  )
  const count = Math.min(10, available.length)
  const prompt = e ? quizById(e.ended ? (e.inspect ?? '') : e.ids[e.picks.length]) : undefined
  const target = useStudy((s) => s.items.find((i) => i.id === prompt?.answer))
  useLayoutEffect(() => {
    if (!e || !prompt || vol?.key !== prompt.dataset) return
    if (e.ended) {
      get().setAxis(get().dataset.initialAxis ?? 'axial')
      get().focus(prompt.answer)
      change({ answered: true, showCross: true })
    } else locateQuestion(prompt)
    document.querySelector('.info-scroll')?.scrollTo(0, 0)
  }, [e, prompt, vol?.key])
  const launch = (pool: Question[]) => openExam(newExam(pool, Date.now()))
  if (!e)
    return (
      <div className="article quiz spot">
        <h1>{t('Thi định vị', 'Timed anatomy exam')}</h1>
        <p>
          {t(
            'Bấm đúng cấu trúc trên từng phim. Đề ngẫu nhiên, tổng thời gian bằng 30 giây mỗi câu. Chỉ mở đáp án khi kết thúc.',
            'Locate a structure on each image. Random targets, with 30 seconds per question pooled across the exam. Answers unlock at the end.',
          )}
        </p>
        <fieldset className="scope">
          <legend>{t('Ngân hàng ca', 'Case bank')}</legend>
          <label>
            <input type="radio" name="scope" checked={scope === 'here'} onChange={() => scopeTo('here')} />
            {ds.name[lang]}
          </label>
          <label>
            <input
              id="mixed-exam"
              type="radio"
              name="scope"
              checked={scope === 'all'}
              onChange={() => scopeTo('all')}
            />
            {t('Tất cả', 'All')} · {new Set(questions.map((q) => q.dataset)).size} {t('bộ ảnh', 'studies')}
          </label>
        </fieldset>
        <p>
          {available.length} {t('câu trong ngân hàng', 'in the bank')} · {count} {t('câu / đề', 'per exam')}
        </p>
        {scope === 'all' && (
          <p className="minor">
            {t(
              'Có thể cần tải thêm dữ liệu. Nên lưu ngoại tuyến trước vì đồng hồ vẫn chạy khi đổi ca.',
              'New cases may need a download. Cache the atlas first; the clock runs during loading.',
            )}
          </p>
        )}
        {previous && !previous.ended ? (
          <Button
            label={t('Tiếp tục bài thi', 'Resume exam')}
            className="primary"
            id="resume-exam"
            onClick={() => openExam(previous)}
          >
            {t('Tiếp tục bài thi', 'Resume exam')} · {previous.picks.length}/{previous.ids.length}
          </Button>
        ) : (
          <Button
            label={t('Bắt đầu thi', 'Start exam')}
            className="primary"
            id="begin-exam"
            onClick={() => launch(available)}
          >
            {t('Bắt đầu thi', 'Start exam')}
          </Button>
        )}
        {previous?.ended && (
          <Button
            label={t('Kết quả lần trước', 'Last result')}
            id="last-exam"
            icon={History}
            onClick={() => openExam(previous)}
          >
            {t('Kết quả lần trước', 'Last result')}
          </Button>
        )}
      </div>
    )
  if (e.ended) {
    const results = examResults(e),
      wrong = results.filter((r) => !r.hit)
    return (
      <div className="article quiz spot" data-practice="exam-results">
        <div className="group-name">{t('Kết quả', 'Results')}</div>
        <h1 id="exam-result">
          {results.length - wrong.length} / {results.length} {t('câu đúng', 'correct')}
        </h1>
        {!saved && <p role="alert">{t('Không lưu được kết quả.', 'Result not saved.')}</p>}
        {wrong.length > 0 && (
          <p>
            {t(
              'Các câu sai hoặc bỏ qua được hẹn ôn sau 10 phút.',
              'Wrong or skipped questions return in 10 minutes.',
            )}
          </p>
        )}
        {target && prompt && <Explanation target={target} />}
        <div className="exam-review">
          {results.map(({ question: q, picked, hit }, i) => {
            const item = allStructures.find((s) => s.id === q.answer && s.dataset === q.dataset)!
            const name = allStructures.find((s) => s.id === picked && s.dataset === q.dataset)?.[lang]
            return (
              <button
                key={q.id}
                data-result={q.id}
                aria-pressed={e.inspect === q.id}
                onClick={() => openExam({ ...e, inspect: q.id })}
              >
                {hit ? <Check size={16} /> : <X size={16} />}
                <span>
                  {i + 1}. {item[lang]}
                  <small>
                    {datasets.find((d) => d.id === q.dataset)?.name[lang]} ·{' '}
                    {hit
                      ? t('Đúng', 'Correct')
                      : picked < 0
                        ? t('Bỏ qua', 'Skipped')
                        : t('Đã chọn: ', 'Picked: ') + (name ?? t('ngoài nhãn', 'outside mask'))}
                  </small>
                </span>
              </button>
            )
          })}
        </div>
        {wrong.length > 0 && (
          <Button
            label={t('Thi lại câu sai', 'Repeat misses')}
            className="primary"
            id="retry-wrong"
            icon={History}
            onClick={() => launch(wrong.map((r) => r.question))}
          >
            {t('Thi lại câu sai', 'Repeat misses')}
          </Button>
        )}
        <Button
          label={t('Đề khác', 'Another exam')}
          icon={RotateCcw}
          id="another-exam"
          onClick={() => selectDrill('exam')}
        >
          {t('Đề khác', 'Another exam')}
        </Button>
      </div>
    )
  }
  if (!prompt || !target) return null
  return (
    <div className="article quiz spot" data-practice="exam">
      <div className="row-between">
        <span>
          {t('Câu', 'Question')} {e.picks.length + 1} / {e.ids.length}
        </span>
        <Timer exam={e} id={prompt.id} />
      </div>
      <progress aria-label={t('Đã nộp', 'Answered')} max={e.ids.length} value={e.picks.length} />
      <p>
        {ds.name[lang]} · {t('Chỉ vị trí', 'Locate')}
      </p>
      <h1 className="ask-target">{target[lang]}</h1>
      <PickControl
        disabled={vol?.quality !== 'full'}
        action={() => gradeExam(prompt.id)}
        title={
          e.picks.length + 1 === e.ids.length
            ? t('Nộp bài', 'Finish')
            : t('Nộp và tiếp tục', 'Submit and continue')
        }
      />
      <Button
        label={t('Bỏ qua câu này', 'Skip question')}
        id="skip-item"
        onClick={() => gradeExam(prompt.id, true)}
      >
        {t('Bỏ qua câu này', 'Skip question')}
      </Button>
      {!saved && <p role="alert">{t('Không lưu được tiến độ.', 'Progress not saved.')}</p>}
    </div>
  )
}
