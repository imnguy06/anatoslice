import { Check, LocateFixed, RotateCcw, Target, ArrowRight } from 'lucide-react'
import { cases } from '../lib/learning'
import { useStudy, get, change, useText } from '../stores/study'
import { startCase } from '../stores/modes'
import { openReviewCase } from '../stores/faculty'
import { labelAt } from '../lib/volume'
import { Notes, Sources } from './SourcesPanel'
import { Button } from './ui'
export default function CaseMode({ faculty = false }: { faculty?: boolean }) {
  const lang = useStudy((s) => s.lang),
    t = useText(),
    id = useStudy((s) => s.caseId),
    answered = useStudy((s) => s.answered)
  const progress = useStudy((s) => s.caseProgress),
    attempt = useStudy((s) => s.caseAttempt)
  const list = cases.filter((c) => c.dataset === get().dataset.id),
    c = list.find((x) => x.id === id)
  if (!c) return null
  const [data, explanation, history] = c.referenceId
  const control = c.controlRef ?? c.referenceId[3]
  const study = get().referenceVolume?.meta?.study ?? ''
  function reveal() {
    change({ answered: true, hidden: [], selected: c!.lesion, hovered: 0 })
    get().focus(c!.lesion)
  }
  function check() {
    const s = get(),
      hit = labelAt(s.volume!, s.point) === c!.lesion
    change({ caseAttempt: hit ? 'hit' : 'miss' })
    if (hit) change({ answered: true, hidden: [], selected: c!.lesion })
  }
  return (
    <div className="article case">
      {!faculty && list.length > 1 && (
        <div className="segmented">
          {list.map((entry, i) => (
            <Button
              key={entry.id}
              active={entry.id === id}
              label={t('Ca ', 'Case ') + (i + 1)}
              onClick={() => void startCase(entry.id)}
            >
              {t('Ca ', 'Case ') + (i + 1)}
            </Button>
          ))}
        </div>
      )}
      <h1>{c.name[lang]}</h1>
      <h3>{t('Bệnh cảnh từ y văn', 'Published vignette')}</h3>
      <p>
        {c.history[lang]}
        <Notes ids={[history]} />
      </p>
      <p className="case-notice">
        {t(
          'Bệnh cảnh và phim thuộc hai người khác nhau. Bộ CT không kèm bệnh sử.',
          'The vignette and CT concern different people. The CT dataset supplies no clinical history.',
        )}
      </p>
      {progress < 0 ? (
        <Button
          label={t('Tải lại', 'Retry')}
          icon={RotateCcw}
          onClick={() => void (faculty ? openReviewCase(id) : startCase(id))}
        >
          {t('Không tải được. Thử lại.', 'Load failed. Retry.')}
        </Button>
      ) : progress < 100 ? (
        <>
          <progress aria-label={t('Tải CT ca bệnh', 'Load case CT')} value={progress} max="100" />
          <p>
            {t('Đang tải CT', 'Loading CT')} · {progress}%
          </p>
        </>
      ) : (
        <>
          {faculty && answered && (
            <>
              <h3>{t('Đề bài', 'Prompt')}</h3>
              <p>
                {c.task[lang]}
                <Notes ids={[data, explanation, ...(c.controlRef ? c.referenceId.slice(3) : [])]} />
              </p>
            </>
          )}
          {!answered ? (
            <div className="task">
              <h3>
                <Target size={16} />
                {t('Tìm tổn thương', 'Find the lesion')}
              </h3>
              <p>
                {c.task[lang]}
                <Notes ids={[data, explanation, ...(c.controlRef ? c.referenceId.slice(3) : [])]} />
              </p>
              <Button
                className="primary"
                icon={Check}
                id="check-case"
                label={t('Kiểm tra điểm chọn', 'Check this point')}
                onClick={check}
              >
                {t('Kiểm tra điểm chọn', 'Check this point')}
              </Button>
              {attempt === 'miss' && (
                <p role="status">
                  {t(
                    'Điểm vừa kiểm tra nằm ngoài nhãn. Thử lát kế bên.',
                    'Last point outside the mask. Try an adjacent slice.',
                  )}
                </p>
              )}
              <Button icon={LocateFixed} label={t('Xem đáp án', 'Reveal')} id="reveal-case" onClick={reveal}>
                {t('Xem đáp án', 'Reveal')}
              </Button>
            </div>
          ) : (
            <div className="response" role="status">
              <h3>
                {attempt === 'hit' && <Check size={16} />}
                {c.label[lang]}
              </h3>
              <p>
                {c.explanation[lang]}
                <Notes ids={[data, explanation, ...c.referenceId.slice(4)]} />
              </p>
              {!faculty && (
                <Button icon={RotateCcw} label={t('Tìm lại', 'Try again')} onClick={() => get().reset()}>
                  {t('Tìm lại', 'Try again')}
                </Button>
              )}
              {!faculty && list.length > 1 && (
                <Button
                  icon={ArrowRight}
                  label={t('Đổi ca', 'Next case')}
                  onClick={() => void startCase(list[(list.indexOf(c) + 1) % list.length].id)}
                >
                  {t('Đổi ca', 'Next case')}
                </Button>
              )}
            </div>
          )}
          <p className="case-notice">
            {t(
              'Đối chiếu: ' +
                study +
                ', nhãn “no_pathology” của bộ dữ liệu. Hai phim cuộn theo vị trí tương đối, chưa đăng ký giải phẫu.',
              'Reference: ' +
                study +
                ', labeled “no_pathology” in the dataset. Scroll is relative, not anatomically registered.',
            )}
            <Notes ids={[control]} />
          </p>
        </>
      )}
      <Sources ids={c.referenceId} />
    </div>
  )
}
