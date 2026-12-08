/** Hàm tiện ích để soạn nội dung bài học gọn hơn (không phải là một chương – không khớp mẫu ch*.ts). */
import type { ContentBlock, Exercise, QuizQuestion } from '@/types'

export const P = (text: string): ContentBlock => ({ type: 'p', text })
export const H = (text: string): ContentBlock => ({ type: 'heading', text })
export const L = (items: string[], ordered = false): ContentBlock => ({ type: 'list', items, ordered })
export const C = (tone: 'info' | 'tip' | 'warning' | 'bank', text: string, title?: string): ContentBlock => ({ type: 'callout', tone, text, title })
export const T = (headers: string[], rows: (string | number | null)[][], caption?: string): ContentBlock => ({ type: 'table', headers, rows, caption })
export const CODE = (sql: string, caption?: string, runnable = true): ContentBlock => ({ type: 'code', sql, caption, runnable })
export const DIAGRAM = (text: string, caption?: string): ContentBlock => ({ type: 'diagram', text, caption })

/** Gán id dạng chXX-e1, chXX-e2… và chapterId cho danh sách bài tập. */
export function exercises(chapterId: string, list: Omit<Exercise, 'id' | 'chapterId'>[]): Exercise[] {
  return list.map((e, i) => ({ ...e, id: `${chapterId}-e${i + 1}`, chapterId }))
}

/** Gán id dạng chXX-q1… cho danh sách câu hỏi. */
export function quizzes(chapterId: string, list: Omit<QuizQuestion, 'id'>[]): QuizQuestion[] {
  return list.map((q, i) => ({ ...q, id: `${chapterId}-q${i + 1}` }))
}
