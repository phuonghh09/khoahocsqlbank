import type { Lesson, QuizQuestion } from '@/types'
import { LEVEL_TESTS } from '@/data/levelTests'
import { LEVELS } from '@/data/outline'

export const LEVEL_PASS = 70
export const FINAL_PASS = 70
/** Bài cuối khóa: mỗi cấp độ 2 câu tổng hợp + 4 câu từ các chương. */
const FINAL_EXTRA_PER_LEVEL = 2
const FINAL_CHAPTER_PER_LEVEL = 4
export const FINAL_EXAM_SIZE = LEVELS.length * (FINAL_EXTRA_PER_LEVEL + FINAL_CHAPTER_PER_LEVEL)

const shuffle = <T,>(arr: T[], rnd = Math.random): T[] => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Bài kiểm tra cấp độ: toàn bộ câu hỏi tổng hợp của cấp độ + 2 câu ngẫu nhiên từ mỗi chương. */
export function composeLevelTest(levelId: string, lessons: Lesson[]): QuizQuestion[] {
  const extra = LEVEL_TESTS.find((t) => t.levelId === levelId)?.extraQuestions ?? []
  const level = LEVELS.find((l) => l.id === levelId)!
  const fromChapters = lessons.filter((l) => level.chapterIds.includes(l.id)).flatMap((l) => shuffle(l.quiz).slice(0, 2))
  return shuffle([...extra, ...fromChapters])
}

/** Bài đánh giá cuối khóa: FINAL_EXAM_SIZE câu trải đều các cấp độ. */
export function composeFinalExam(lessons: Lesson[]): QuizQuestion[] {
  const out: QuizQuestion[] = []
  for (const level of LEVELS) {
    const extra = LEVEL_TESTS.find((t) => t.levelId === level.id)?.extraQuestions ?? []
    out.push(...shuffle(extra).slice(0, FINAL_EXTRA_PER_LEVEL))
    const pool = lessons.filter((l) => level.chapterIds.includes(l.id)).flatMap((l) => l.quiz)
    out.push(...shuffle(pool).slice(0, FINAL_CHAPTER_PER_LEVEL))
  }
  return shuffle(out)
}
