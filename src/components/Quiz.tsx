import { useLayoutEffect, useMemo, useState } from 'react'
import { ArrowRight, LocateFixed, Check, X, History } from 'lucide-react'
import { questions, loadStored, saveStored, schedule, shuffle, deck } from '../lib/learning'
import type { Review } from '../lib/learning'
import { useStudy, change, get, useText } from '../stores/study'
import { Button } from './ui'
import { byId } from '../lib/references'
import { Notes, Sources } from './SourcesPanel'
import Practice from './Practice'
export default function Quiz() {
  return (
    <Practice>
      <NamingQuiz />
    </Practice>
  )
}
function NamingQuiz() {
  const ds = useStudy((s) => s.dataset.id),
    lang = useStudy((s) => s.lang),
    t = useText()
  const pool = useMemo(() => questions.filter((q) => q.dataset === ds), [ds])
  const [review, set] = useState<Review>(() => loadStored('review', {}))
  const [queue, start] = useState(() => deck(pool, review, Date.now()))
  const [n, next] = useState(0),
    [score, grade] = useState(0),
    [choice, pick] = useState(0)
  const [saved, save] = useState(true)
  const q = queue[n]
  const choices = useMemo(() => (q ? shuffle(q.choices) : []), [q])
  const items = useStudy((s) => s.items)
  const target = items.find((x) => x.id === q?.answer)
  const missed = pool.filter((q) => review[q.id]?.streak === 0).length
  const due = pool.filter((q) => review[q.id]?.due <= Date.now()).length
  useLayoutEffect(() => {
    if (!target) return
    change({
      answered: false,
      tilt: [0, 0],
      axis: get().dataset.initialAxis ?? 'axial',
      labels: true,
      tool: 'select',
      showCross: true,
      hovered: 0,
    })
    get().focus(target.id)
    document.querySelector('.info-scroll')?.scrollTo(0, 0)
  }, [target, queue])
  const answer = (id: number) => {
    if (choice) return
    const correct = q.answer === id
    const state = { ...review, [q.id]: schedule(review[q.id], correct, Date.now()) }
    set(state)
    save(saveStored('review', state))
    pick(id)
    grade(score + Number(correct))
    change({ answered: true })
    get().focus(q.answer)
  }
  const restart = (wrong = false) => {
    start(deck(pool, review, Date.now(), wrong))
    next(0)
    grade(0)
    pick(0)
    change({ answered: false })
  }
  const practice = (
    <div className="review-actions">
      <span>
        {t('Đến hạn', 'Due')}: {due} · {t('Cần ôn', 'To review')}: {missed}
      </span>
      {missed > 0 && (
        <Button label={t('Ôn câu sai', 'Review missed')} icon={History} onClick={() => restart(true)}>
          {t('Ôn câu sai', 'Review missed')}
        </Button>
      )}
      {!saved && <p role="alert">{t('Không lưu được tiến độ.', 'Progress could not be saved.')}</p>}
    </div>
  )
  if (!q || !target)
    return (
      <div className="article quiz">
        <div className="group-name">{t('Kết quả', 'Results')}</div>
        <h1>
          {score} / {queue.length} {t('câu đúng', 'correct')}
        </h1>
        <p>
          {t(
            'Câu sai được hẹn lại sau 10 phút. Trả lời đúng sẽ kéo dài khoảng ôn.',
            'Missed questions are due in 10 minutes. Correct answers extend the interval.',
          )}
        </p>
        <Button
          className="primary"
          icon={ArrowRight}
          label={t('Học tiếp', 'Continue')}
          onClick={() => restart()}
        >
          {t('Học tiếp', 'Continue')}
        </Button>
        {practice}
      </div>
    )
  return (
    <div className="article quiz">
      <div className="row-between">
        <span>
          {t('Câu', 'Question')} {n + 1} / {queue.length}
        </span>
        <span className="num">
          {t('Đúng', 'Correct')} {score}
        </span>
      </div>
      <progress
        aria-label={t('Số câu đã trả lời', 'Questions answered')}
        max={queue.length}
        value={n + Number(!!choice)}
      />
      <h1>{t('Đây là cấu trúc nào?', 'Which structure is this?')}</h1>
      <p>
        {t('Xác định cấu trúc có viền màu trên lát cắt.', 'Identify the outlined structure on the slice.')}
        <Notes ids={q.referenceId.filter((r) => byId(r).type === 'dataset')} />
      </p>
      <Button
        className="focus-button"
        icon={LocateFixed}
        label={t('Trở lại điểm hỏi', 'Return to target')}
        onClick={() => get().focus(q.answer)}
      >
        {t('Trở lại điểm hỏi', 'Return to target')}
      </Button>
      <div className="answers">
        {choices.map((id, i) => (
          <button
            className={
              'answer' + (choice && q.answer === id ? ' correct' : '') + (choice === id ? ' picked' : '')
            }
            key={id}
            onClick={() => answer(id)}
            disabled={!!choice}
          >
            <span className="num">{'ABCD'[i]}</span>
            {items.find((s) => s.id === id)?.[lang]}
            {choice !== 0 && (q.answer === id ? <Check size={17} /> : id === choice ? <X size={17} /> : null)}
          </button>
        ))}
      </div>
      {choice !== 0 && (
        <div className="response" role="status">
          <strong>
            {choice === q.answer ? t('Chính xác', 'Correct') : t('Đáp án', 'Answer')}: {target[lang]}
          </strong>
          <p>
            {target.description[lang]}
            <Notes ids={q.referenceId.slice(0, 2)} />
          </p>
          <p className="schedule">
            {t('Ôn lại', 'Review')} ·{' '}
            {new Date(review[q.id].due).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', {
              dateStyle: 'short',
              timeStyle: 'short',
            })}
          </p>
          <Button
            className="primary"
            icon={ArrowRight}
            id="quiz-next"
            label={t('Tiếp theo', 'Next')}
            onClick={() => {
              pick(0)
              next(n + 1)
            }}
          >
            {n + 1 === queue.length ? t('Kết quả', 'Results') : t('Câu tiếp', 'Next question')}
          </Button>
        </div>
      )}
      <Sources ids={q.referenceId} item={choice ? target : undefined} />
      {practice}
    </div>
  )
}
