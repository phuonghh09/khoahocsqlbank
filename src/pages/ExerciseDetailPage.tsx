import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { chapterById } from '@/data/outline'
import { useLesson } from '@/hooks/useLesson'
import { useProgress } from '@/features/progress/store'
import { ExerciseRunner } from '@/features/exercises/ExerciseRunner'
import { DifficultyBadge, EmptyState, Loading } from '@/components/ui/primitives'
import { RichText } from '@/components/ui/RichText'
import { useDbStatus } from '@/hooks/useDbStatus'

export default function ExerciseDetailPage() {
  const { exerciseId = '' } = useParams()
  const chapterId = exerciseId.split('-')[0]
  const meta = chapterById(chapterId)
  const state = useLesson(meta ? chapterId : undefined)
  const { exercises, recordExercise } = useProgress()
  useDbStatus(true)

  if (!meta) return <EmptyState title="Không tìm thấy bài tập" />
  if (state.status === 'loading') return <Loading />
  if (state.status === 'error' || !state.data) return <EmptyState title="Không tải được bài tập" />
  const list = state.data.exercises
  const idx = list.findIndex((e) => e.id === exerciseId)
  const ex = list[idx]
  if (!ex) return <EmptyState title="Không tìm thấy bài tập" />
  const prev = list[idx - 1]
  const next = list[idx + 1]

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to="/exercises" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
        <ArrowLeft className="size-4" /> Danh sách bài tập
      </Link>
      <div className="card space-y-4 p-5 sm:p-6">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
            Chương {meta.number}. {meta.title} · Bài {idx + 1}/{list.length}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{ex.title}</h1>
            <DifficultyBadge level={ex.difficulty} />
          </div>
        </div>
        <p className="prose-lesson">
          <RichText text={ex.prompt} />
        </p>
        <ExerciseRunner key={ex.id} task={ex} status={exercises[ex.id]?.status} initialSql={exercises[ex.id]?.lastSql} onRecord={(s, sql) => recordExercise(ex.id, s, ex.title, sql)} />
      </div>
      <nav className="flex justify-between gap-3" aria-label="Điều hướng bài tập">
        {prev ? (
          <Link className="btn-secondary" to={`/exercises/${prev.id}`}>
            <ArrowLeft className="size-4" /> Bài trước
          </Link>
        ) : (
          <Link className="btn-secondary" to={`/lessons/${meta.id}`}>
            <ArrowLeft className="size-4" /> Về bài học
          </Link>
        )}
        {next ? (
          <Link className="btn-primary" to={`/exercises/${next.id}`}>
            Bài tiếp <ArrowRight className="size-4" />
          </Link>
        ) : (
          <Link className="btn-primary" to={`/lessons/${meta.id}#kiem-tra`}>
            Làm kiểm tra nhanh <ArrowRight className="size-4" />
          </Link>
        )}
      </nav>
    </div>
  )
}
