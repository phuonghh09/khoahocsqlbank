import { CHAPTERS, LEVELS } from '@/data/outline'
import { EXERCISES_PER_CHAPTER } from '@/data/constants'
import type { ChapterStatus, ExerciseRecord } from '@/types'
import type { ChapterRecord, QuizRecord } from './store'

/** Tỷ trọng đánh giá (không có dự án cuối khóa). */
export const WEIGHTS = { quiz: 0.2, exercises: 0.4, banking: 0.4 } as const

export interface ScoreBreakdown {
  quiz: number // 0..1
  exercises: number
  banking: number
  total: number // 0..100
}

/** Bài tập thực hành nghiệp vụ ngân hàng: Level 04 và Level 06 (làm báo cáo thực tế). */
const BANKING_LEVELS = ['L04', 'L06']

export function computeScore(
  quizzes: Record<string, QuizRecord>,
  exercises: Record<string, ExerciseRecord>,
): ScoreBreakdown {
  const quiz = CHAPTERS.reduce((s, ch) => {
    const q = quizzes[ch.id]
    return s + (q ? q.best / q.total : 0)
  }, 0) / CHAPTERS.length

  const passedIn = (chapterIds: string[]) =>
    Object.entries(exercises).filter(([id, r]) => r.status === 'passed' && chapterIds.includes(id.split('-')[0])).length
  const bankingIds = CHAPTERS.filter((c) => BANKING_LEVELS.includes(c.levelId)).map((c) => c.id)
  const otherIds = CHAPTERS.filter((c) => !BANKING_LEVELS.includes(c.levelId)).map((c) => c.id)
  const exercisesScore = passedIn(otherIds) / (otherIds.length * EXERCISES_PER_CHAPTER)
  const banking = passedIn(bankingIds) / (bankingIds.length * EXERCISES_PER_CHAPTER)

  const total = (quiz * WEIGHTS.quiz + exercisesScore * WEIGHTS.exercises + banking * WEIGHTS.banking) * 100
  return { quiz, exercises: exercisesScore, banking, total: Math.round(total * 10) / 10 }
}

export const chapterStatus = (chapters: Record<string, ChapterRecord>, id: string): ChapterStatus => chapters[id]?.status ?? 'not-started'

export function levelProgress(chapters: Record<string, ChapterRecord>, levelId: string) {
  const level = LEVELS.find((l) => l.id === levelId)!
  const done = level.chapterIds.filter((id) => chapterStatus(chapters, id) === 'completed').length
  return { done, total: level.chapterIds.length, ratio: done / level.chapterIds.length }
}

export function overallProgress(chapters: Record<string, ChapterRecord>) {
  const done = CHAPTERS.filter((c) => chapterStatus(chapters, c.id) === 'completed').length
  return { done, total: CHAPTERS.length, ratio: done / CHAPTERS.length }
}

/** Chương nên học tiếp: chương đang học gần nhất, nếu không thì chương chưa hoàn thành đầu tiên. */
export function nextChapterId(chapters: Record<string, ChapterRecord>, lastChapterId?: string) {
  if (lastChapterId && chapterStatus(chapters, lastChapterId) !== 'completed') return lastChapterId
  return CHAPTERS.find((c) => chapterStatus(chapters, c.id) !== 'completed')?.id
}
