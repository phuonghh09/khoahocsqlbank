import { lazy, Suspense, useCallback, useState } from 'react'
import { CheckCircle2, Eye, Lightbulb, Play, RotateCcw, ShieldCheck, XCircle } from 'lucide-react'
import type { ExerciseCheck, RichText as RT } from '@/types'
import { RichText } from '@/components/ui/RichText'
import { SqlCode } from '@/components/ui/SqlCode'
import { Badge, Callout, Loading } from '@/components/ui/primitives'
import { ResultTable } from '@/components/ui/ResultTable'
import { db } from '@/features/playground/dbClient'
import { ResultPanel } from '@/features/playground/ResultPanel'
import type { ExecResult } from '@/features/playground/protocol'
import type { GradeResult } from '@/features/playground/engine'

const SqlEditor = lazy(() => import('@/features/playground/SqlEditor'))

export interface RunnableTask {
  id: string
  prompt: RT
  tables: string[]
  hint: RT
  solution: string
  explanation: RT
  check: ExerciseCheck
  starterSql?: string
}

interface Props {
  task: RunnableTask
  initialSql?: string
  status?: 'attempted' | 'passed' | 'viewed-solution'
  onRecord: (status: 'attempted' | 'passed' | 'viewed-solution', sql?: string) => void
}

const STARTER = (task: RunnableTask) =>
  task.starterSql
    ? `-- Script cũ cần sửa (đã nạp sẵn). Sửa trực tiếp rồi bấm "Kiểm tra kết quả".\n${task.starterSql}\n`
    : `-- Viết câu SQL của bạn tại đây\n-- Bảng liên quan: ${task.tables.join(', ')}\n`

export function ExerciseRunner({ task, initialSql, status, onRecord }: Props) {
  const isSelf = task.check.mode === 'self'
  const [sql, setSql] = useState(initialSql ?? (isSelf ? '' : STARTER(task)))
  const [busy, setBusy] = useState(false)
  const [run, setRun] = useState<ExecResult | null>(null)
  const [graded, setGraded] = useState<GradeResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [tried, setTried] = useState(false)

  const exec = useCallback(async () => {
    setBusy(true)
    setError(null)
    setGraded(null)
    try {
      setRun(await db.isolated(sql, 500))
      setTried(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }, [sql])

  const check = async () => {
    setBusy(true)
    setError(null)
    setRun(null)
    try {
      const r = await db.grade(sql, task.solution, task.check)
      setGraded(r)
      setTried(true)
      onRecord(r.pass ? 'passed' : 'attempted', sql)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const reveal = () => {
    setShowSolution(true)
    if (status !== 'passed') onRecord('viewed-solution', sql || undefined)
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <span>Bảng liên quan:</span>
        {task.tables.map((t) => (
          <Badge key={t} className="font-mono">
            {t}
          </Badge>
        ))}
        {status === 'passed' && (
          <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
            <CheckCircle2 className="size-3.5" /> Đã đạt
          </Badge>
        )}
        {!isSelf && <span className="ml-auto hidden sm:inline">Ctrl/⌘ + Enter để chạy</span>}
      </div>

      {isSelf ? (
        <textarea className="input min-h-28 font-mono" value={sql} onChange={(e) => setSql(e.target.value)} placeholder="Viết câu trả lời / câu lệnh của bạn tại đây, sau đó so sánh với đáp án mẫu." aria-label="Câu trả lời của bạn" />
      ) : (
        <Suspense fallback={<Loading label="Đang tải trình soạn thảo…" />}>
          <SqlEditor value={sql} onChange={setSql} onRun={exec} minHeight="120px" ariaLabel={`Trình soạn thảo cho bài ${task.id}`} />
        </Suspense>
      )}

      <div className="flex flex-wrap gap-2">
        {!isSelf && (
          <>
            <button type="button" className="btn-secondary" onClick={exec} disabled={busy}>
              <Play className="size-4" /> Chạy thử
            </button>
            <button type="button" className="btn-primary" onClick={check} disabled={busy}>
              <ShieldCheck className="size-4" /> {busy ? 'Đang chấm…' : 'Kiểm tra kết quả'}
            </button>
          </>
        )}
        {isSelf && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setTried(true)
              reveal()
              onRecord('passed', sql)
            }}
          >
            <ShieldCheck className="size-4" /> Nộp & so sánh đáp án mẫu
          </button>
        )}
        <button type="button" className="btn-ghost" onClick={() => setShowHint((v) => !v)}>
          <Lightbulb className="size-4" /> {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
        </button>
        <button type="button" className="btn-ghost" onClick={reveal} disabled={showSolution}>
          <Eye className="size-4" /> Xem lời giải
        </button>
        {!isSelf && (
          <button type="button" className="btn-ghost" onClick={() => { setSql(STARTER(task)); setRun(null); setGraded(null) }}>
            <RotateCcw className="size-4" /> Làm lại
          </button>
        )}
      </div>

      {showHint && <Callout tone="tip" title="Gợi ý">{task.hint}</Callout>}
      {!tried && showSolution && !isSelf && <Callout tone="info">Bạn đang xem lời giải trước khi thử. Hãy tự gõ lại câu lệnh và bấm “Kiểm tra kết quả” để ghi nhận bài đạt.</Callout>}

      {error && <Callout tone="error">{error}</Callout>}
      {run && <ResultPanel outcome={run} maxRows={50} />}
      {graded && (
        <div className="space-y-3" aria-live="polite">
          {graded.error ? (
            <Callout tone="error" title="Câu lệnh bị lỗi">
              <div className="font-mono text-xs opacity-80">{graded.error}</div>
              <div className="mt-1">💡 {graded.errorHint}</div>
            </Callout>
          ) : (
            <div className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${graded.pass ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100' : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'}`}>
              {graded.pass ? <CheckCircle2 className="size-5 shrink-0" /> : <XCircle className="size-5 shrink-0" />}
              <div>
                <div className="font-semibold">{graded.pass ? 'Đạt' : 'Chưa đạt'}</div>
                <div>{graded.message}</div>
              </div>
            </div>
          )}
          {graded.learner && <ResultTable result={graded.learner} maxRows={20} caption={`Kết quả của bạn (${graded.learner.values.length}${graded.learner.values.length === 50 ? '+' : ''} dòng, hiển thị tối đa 20)`} dense />}
          {graded.expected && !graded.pass && (
            <details className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800">
              <summary className="cursor-pointer font-medium text-slate-700 dark:text-slate-200">Xem kết quả kỳ vọng để so sánh</summary>
              <div className="mt-3">
                <ResultTable result={graded.expected} maxRows={20} dense />
              </div>
            </details>
          )}
        </div>
      )}

      {showSolution && (
        <div className="space-y-2 rounded-xl border border-brand-200 bg-brand-50/50 p-4 dark:border-brand-900 dark:bg-brand-950/30">
          <div className="text-sm font-semibold text-brand-900 dark:text-brand-100">{isSelf ? 'Đáp án mẫu' : 'Lời giải'}</div>
          {isSelf && !/^\s*(SELECT|WITH|CREATE|INSERT|UPDATE|DELETE|BEGIN|GRANT|REVOKE|ALTER|DROP|EXPLAIN|--)/i.test(task.solution) ? (
            <p className="whitespace-pre-line text-sm leading-6">{task.solution}</p>
          ) : (
            <SqlCode sql={task.solution} caption="Lời giải tham khảo" />
          )}
          <div className="text-sm leading-6">
            <span className="font-semibold">Giải thích: </span>
            <RichText text={task.explanation} />
          </div>
        </div>
      )}
    </div>
  )
}
