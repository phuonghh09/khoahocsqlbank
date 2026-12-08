import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { CHAPTERS, LEVELS, chapterById } from '@/data/outline'
import { useLessons } from '@/hooks/useLesson'
import { useProgress } from '@/features/progress/store'
import { QuizRunner } from '@/features/quiz/QuizRunner'
import { FINAL_EXAM_SIZE, FINAL_PASS, LEVEL_PASS, composeFinalExam, composeLevelTest } from '@/features/quiz/compose'
import { EmptyState, Loading, PageHeader } from '@/components/ui/primitives'

export default function QuizPage() {
  const { quizKey = '' } = useParams()
  const chapter = chapterById(quizKey)
  const level = quizKey.startsWith('level-') ? LEVELS.find((l) => `level-${l.id}` === quizKey) : undefined
  const isFinal = quizKey === 'final-exam'
  const ids = chapter ? [chapter.id] : level ? level.chapterIds : isFinal ? CHAPTERS.map((c) => c.id) : []
  const state = useLessons(ids)
  const { quizzes, recordQuiz } = useProgress()
  const [seed, setSeed] = useState(0)

  const questions = useMemo(() => {
    if (state.status !== 'ready') return []
    if (chapter) return state.data[0]?.quiz ?? []
    if (level) return composeLevelTest(level.id, state.data)
    if (isFinal) return composeFinalExam(state.data)
    return []
  }, [state, quizKey, seed])

  if (!chapter && !level && !isFinal) return <EmptyState title="Không tìm thấy bài kiểm tra" />

  const title = chapter ? `Kiểm tra nhanh – Chương ${chapter.number}. ${chapter.title}` : level ? `Kiểm tra tổng hợp Level ${String(level.number).padStart(2, '0')} – ${level.title}` : 'Bài đánh giá cuối khóa'
  const desc = chapter
    ? 'Câu hỏi trắc nghiệm củng cố kiến thức của chương.'
    : level
      ? `Gồm các câu hỏi tổng hợp của cấp độ và câu hỏi ngẫu nhiên từ từng chương. Đạt khi ≥ ${LEVEL_PASS}%.`
      : `${FINAL_EXAM_SIZE} câu hỏi ngẫu nhiên trải đều ${LEVELS.length} cấp độ. Đạt khi ≥ ${FINAL_PASS}%. Mỗi lần làm sẽ có bộ câu hỏi khác nhau.`

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/quiz" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
        <ArrowLeft className="size-4" /> Tất cả bài kiểm tra
      </Link>
      <PageHeader
        title={title}
        description={desc}
        actions={
          !chapter && (
            <button type="button" className="btn-secondary" onClick={() => setSeed((s) => s + 1)}>
              <RefreshCw className="size-4" /> Đề khác
            </button>
          )
        }
      />
      {state.status === 'loading' && <Loading label="Đang chuẩn bị câu hỏi…" />}
      {state.status === 'error' && <EmptyState title="Không tải được câu hỏi">{state.error}</EmptyState>}
      {state.status === 'ready' && questions.length > 0 && (
        <QuizRunner
          key={`${quizKey}-${seed}`}
          questions={questions}
          best={quizzes[quizKey]}
          passScore={chapter ? undefined : level ? LEVEL_PASS : FINAL_PASS}
          onFinish={(score, total) => recordQuiz(quizKey, score, total, title)}
        />
      )}
    </div>
  )
}
