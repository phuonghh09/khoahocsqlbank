import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ActivityEntry, ChapterStatus, ExerciseRecord, QuizAttempt } from '@/types'

export interface QuizRecord {
  best: number
  total: number
  attempts: number
  last: QuizAttempt
}

export interface ChapterRecord {
  status: ChapterStatus
  openedAt?: string
  completedAt?: string
}

interface ProgressState {
  learnerName: string
  chapters: Record<string, ChapterRecord>
  /** key: chapterId | `level-L01` | `final-exam` */
  quizzes: Record<string, QuizRecord>
  exercises: Record<string, ExerciseRecord>
  lastChapterId?: string
  activity: ActivityEntry[]

  setLearnerName: (name: string) => void
  openChapter: (id: string, title: string) => void
  completeChapter: (id: string, title: string) => void
  reopenChapter: (id: string) => void
  recordQuiz: (key: string, score: number, total: number, label: string) => void
  recordExercise: (id: string, status: ExerciseRecord['status'], label: string, sql?: string) => void
  resetAll: () => void
}

const now = () => new Date().toISOString()
const pushActivity = (list: ActivityEntry[], entry: Omit<ActivityEntry, 'at'>) => [{ ...entry, at: now() }, ...list].slice(0, 150)

/** Trạng thái đã đạt không bị hạ cấp: passed > viewed-solution > attempted. */
const RANK: Record<ExerciseRecord['status'], number> = { attempted: 0, 'viewed-solution': 1, passed: 2 }
const merge = (prev: ExerciseRecord | undefined, status: ExerciseRecord['status'], sql?: string): ExerciseRecord => ({
  status: prev && RANK[prev.status] > RANK[status] ? prev.status : status,
  lastSql: sql ?? prev?.lastSql,
  at: now(),
})

const initial = {
  learnerName: '',
  chapters: {},
  quizzes: {},
  exercises: {},
  lastChapterId: undefined,
  activity: [],
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      ...initial,
      setLearnerName: (learnerName) => set({ learnerName }),
      openChapter: (id, title) =>
        set((s) => {
          const prev = s.chapters[id]
          if (prev && prev.status !== 'not-started')
            return s.lastChapterId === id ? s : { lastChapterId: id }
          return {
            lastChapterId: id,
            chapters: { ...s.chapters, [id]: { status: 'in-progress', openedAt: now() } },
            activity: pushActivity(s.activity, { kind: 'lesson-open', label: `Bắt đầu học: ${title}` }),
          }
        }),
      completeChapter: (id, title) =>
        set((s) => ({
          chapters: { ...s.chapters, [id]: { ...s.chapters[id], status: 'completed', completedAt: now() } },
          activity: pushActivity(s.activity, { kind: 'lesson-complete', label: `Hoàn thành: ${title}` }),
        })),
      reopenChapter: (id) =>
        set((s) => ({ chapters: { ...s.chapters, [id]: { ...s.chapters[id], status: 'in-progress', completedAt: undefined } } })),
      recordQuiz: (key, score, total, label) =>
        set((s) => {
          const prev = s.quizzes[key]
          const last = { score, total, at: now() }
          const kind: ActivityEntry['kind'] = key.startsWith('level-') ? 'level-test' : key === 'final-exam' ? 'final-exam' : 'quiz'
          return {
            quizzes: { ...s.quizzes, [key]: { best: Math.max(prev?.best ?? 0, score), total, attempts: (prev?.attempts ?? 0) + 1, last } },
            activity: pushActivity(s.activity, { kind, label: `${label}: ${score}/${total}` }),
          }
        }),
      recordExercise: (id, status, label, sql) =>
        set((s) => ({
          exercises: { ...s.exercises, [id]: merge(s.exercises[id], status, sql) },
          activity: status === 'passed' && s.exercises[id]?.status !== 'passed' ? pushActivity(s.activity, { kind: 'exercise', label: `Đạt bài tập: ${label}` }) : s.activity,
        })),
      resetAll: () => set({ ...initial }),
    }),
    { name: 'banksql-progress', version: 1 },
  ),
)
