import { useMemo, useState } from 'react'
import { CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react'
import type { QuizQuestion } from '@/types'
import { RichText } from '@/components/ui/RichText'
import { ProgressBar } from '@/components/ui/primitives'

interface Props {
  questions: QuizQuestion[]
  onFinish: (score: number, total: number) => void
  best?: { best: number; total: number; attempts: number }
  passScore?: number // %
  title?: string
}

/** Bộ làm quiz: chọn đáp án, nộp bài, xem đúng/sai và giải thích từng câu. */
export function QuizRunner({ questions, onFinish, best, passScore, title }: Props) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [round, setRound] = useState(0)
  const score = useMemo(() => questions.filter((q) => answers[q.id] === q.answer).length, [answers, questions])
  const answered = Object.keys(answers).length
  const pct = Math.round((score / questions.length) * 100)

  const submit = () => {
    setSubmitted(true)
    onFinish(score, questions.length)
  }
  const retry = () => {
    setAnswers({})
    setSubmitted(false)
    setRound((r) => r + 1)
  }

  return (
    <div className="space-y-4" key={round}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
        <span>
          {title ? `${title} · ` : ''}
          {questions.length} câu hỏi{passScore ? ` · Đạt khi ≥ ${passScore}%` : ''}
        </span>
        {best && (
          <span>
            Điểm cao nhất: <strong className="text-slate-800 dark:text-slate-100">{best.best}/{best.total}</strong> · {best.attempts} lần làm
          </span>
        )}
      </div>
      {!submitted && <ProgressBar value={answered / questions.length} label="Số câu đã trả lời" />}

      <ol className="space-y-4">
        {questions.map((q, qi) => {
          const chosen = answers[q.id]
          const correct = chosen === q.answer
          return (
            <li key={q.id} className="card p-4 sm:p-5">
              <fieldset>
                <legend className="mb-3 text-[0.95rem] font-medium leading-6 text-slate-900 dark:text-white">
                  <span className="mr-1.5 text-brand-600 dark:text-brand-300">Câu {qi + 1}.</span>
                  <RichText text={q.question} />
                </legend>
                <div className="grid gap-2">
                  {q.options.map((opt, oi) => {
                    const isChosen = chosen === oi
                    const isAnswer = q.answer === oi
                    let cls = 'border-slate-200 hover:border-brand-300 hover:bg-brand-50/50 dark:border-slate-700 dark:hover:bg-slate-800'
                    if (!submitted && isChosen) cls = 'border-brand-500 bg-brand-50 ring-1 ring-brand-500 dark:bg-brand-950/50'
                    if (submitted && isAnswer) cls = 'border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40'
                    if (submitted && isChosen && !isAnswer) cls = 'border-rose-400 bg-rose-50 dark:border-rose-700 dark:bg-rose-950/40'
                    return (
                      <label key={oi} className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors ${cls} ${submitted ? 'cursor-default' : ''}`}>
                        <input
                          type="radio"
                          name={`${q.id}-${round}`}
                          className="mt-1 accent-brand-600"
                          checked={isChosen}
                          disabled={submitted}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                        />
                        <span className="flex-1">
                          <RichText text={opt} />
                        </span>
                        {submitted && isAnswer && <CheckCircle2 className="size-4 shrink-0 text-emerald-600" aria-label="Đáp án đúng" />}
                        {submitted && isChosen && !isAnswer && <XCircle className="size-4 shrink-0 text-rose-600" aria-label="Bạn chọn sai" />}
                      </label>
                    )
                  })}
                </div>
              </fieldset>
              {submitted && (
                <div className={`mt-3 rounded-lg px-3 py-2 text-sm leading-6 ${correct ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100' : 'bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100'}`}>
                  <strong>{chosen === undefined ? 'Chưa trả lời. ' : correct ? 'Chính xác. ' : 'Chưa đúng. '}</strong>
                  <RichText text={q.explanation} />
                </div>
              )}
            </li>
          )
        })}
      </ol>

      {!submitted ? (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary" onClick={submit} disabled={answered === 0}>
            Nộp bài
          </button>
          {answered < questions.length && <span className="text-sm text-slate-500">Bạn đã trả lời {answered}/{questions.length} câu.</span>}
        </div>
      ) : (
        <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
          <div className="flex items-center gap-3">
            <Trophy className={`size-8 ${passScore && pct < passScore ? 'text-slate-400' : 'text-gold-500'}`} aria-hidden />
            <div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">
                {score}/{questions.length} câu đúng ({pct}%)
              </div>
              <div className="text-sm text-slate-500">
                {passScore ? (pct >= passScore ? 'Chúc mừng, bạn đã đạt!' : `Chưa đạt ngưỡng ${passScore}%. Ôn lại và thử lần nữa nhé.`) : pct === 100 ? 'Xuất sắc!' : 'Xem giải thích từng câu bên trên.'}
              </div>
            </div>
          </div>
          <button type="button" className="btn-secondary" onClick={retry}>
            <RotateCcw className="size-4" /> Làm lại
          </button>
        </div>
      )}
    </div>
  )
}
