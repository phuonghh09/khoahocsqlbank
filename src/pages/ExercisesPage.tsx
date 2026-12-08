import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronRight, Circle, Eye, PencilLine } from 'lucide-react'
import { CHAPTERS, LEVELS } from '@/data/outline'
import { useLessons } from '@/hooks/useLesson'
import { useProgress } from '@/features/progress/store'
import { DifficultyBadge, EmptyState, Loading, PageHeader, DIFFICULTY_LABEL } from '@/components/ui/primitives'
import { renderInline } from '@/components/ui/RichText'
import type { Difficulty } from '@/types'

const ALL_IDS = CHAPTERS.map((c) => c.id)
type StatusFilter = 'all' | 'todo' | 'passed'

export default function ExercisesPage() {
  const state = useLessons(ALL_IDS)
  const exercises = useProgress((s) => s.exercises)
  const [level, setLevel] = useState('all')
  const [diff, setDiff] = useState<'all' | Difficulty>('all')
  const [status, setStatus] = useState<StatusFilter>('all')

  const groups = useMemo(() => {
    if (state.status !== 'ready') return []
    return state.data
      .map((lesson) => {
        const meta = CHAPTERS.find((c) => c.id === lesson.id)!
        const items = lesson.exercises.filter((e) => {
          const st = exercises[e.id]?.status
          return (diff === 'all' || e.difficulty === diff) && (status === 'all' || (status === 'passed' ? st === 'passed' : st !== 'passed'))
        })
        return { meta, items }
      })
      .filter((g) => (level === 'all' || g.meta.levelId === level) && g.items.length > 0)
  }, [state, exercises, level, diff, status])

  const total = state.status === 'ready' ? state.data.reduce((s, l) => s + l.exercises.length, 0) : 0
  const passed = Object.values(exercises).filter((e) => e.status === 'passed').length

  return (
    <div>
      <PageHeader
        eyebrow="Bài tập"
        title="Bài tập theo chương"
        description={`Mỗi chương có 3 bài tập: Cơ bản → Trung bình → Thử thách. Bài SQL được chấm tự động bằng cách so sánh tập kết quả với lời giải. Đã đạt ${passed}/${total || 90} bài.`}
      />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row">
        <label className="sr-only" htmlFor="ex-level">
          Lọc theo cấp độ
        </label>
        <select id="ex-level" className="input lg:w-72" value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="all">Tất cả cấp độ</option>
          {LEVELS.map((l) => (
            <option key={l.id} value={l.id}>
              Level {String(l.number).padStart(2, '0')} – {l.title}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo độ khó">
          {(['all', 'basic', 'medium', 'challenge'] as const).map((d) => (
            <button key={d} type="button" aria-pressed={diff === d} onClick={() => setDiff(d)} className={`btn px-3 py-1.5 ${diff === d ? 'bg-brand-600 text-white' : 'border border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
              {d === 'all' ? 'Mọi độ khó' : DIFFICULTY_LABEL[d]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo trạng thái">
          {(
            [
              ['all', 'Tất cả'],
              ['todo', 'Chưa đạt'],
              ['passed', 'Đã đạt'],
            ] as [StatusFilter, string][]
          ).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={status === v} onClick={() => setStatus(v)} className={`btn px-3 py-1.5 ${status === v ? 'bg-brand-600 text-white' : 'border border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {state.status === 'loading' && <Loading label="Đang tải danh sách bài tập…" />}
      {state.status === 'error' && <EmptyState title="Không tải được bài tập">{state.error}</EmptyState>}
      {state.status === 'ready' && groups.length === 0 && <EmptyState title="Không có bài tập phù hợp bộ lọc" />}

      <div className="space-y-5">
        {groups.map(({ meta, items }) => (
          <section key={meta.id} className="card overflow-hidden">
            <h2 className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <span className="font-semibold">
                Chương {meta.number}. {meta.title}
              </span>
              <Link to={`/lessons/${meta.id}#bai-tap`} className="shrink-0 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300">
                Mở bài học
              </Link>
            </h2>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((e) => {
                const st = exercises[e.id]?.status
                return (
                  <li key={e.id}>
                    <Link to={`/exercises/${e.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-brand-50/50 dark:hover:bg-slate-800/50">
                      {st === 'passed' ? (
                        <CheckCircle2 className="size-5 shrink-0 text-emerald-600" aria-label="Đã đạt" />
                      ) : st === 'viewed-solution' ? (
                        <Eye className="size-5 shrink-0 text-amber-500" aria-label="Đã xem lời giải" />
                      ) : st === 'attempted' ? (
                        <PencilLine className="size-5 shrink-0 text-sky-500" aria-label="Đã thử" />
                      ) : (
                        <Circle className="size-5 shrink-0 text-slate-300" aria-label="Chưa làm" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{e.title}</span>
                        <span className="block truncate text-sm text-slate-500">{renderInline(e.prompt)}</span>
                      </span>
                      {e.check.mode === 'self' && <span className="hidden text-xs text-slate-400 sm:inline">Tự luận</span>}
                      <DifficultyBadge level={e.difficulty} />
                      <ChevronRight className="size-4 shrink-0 text-slate-400" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
