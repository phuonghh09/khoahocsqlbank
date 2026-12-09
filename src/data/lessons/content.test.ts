import { describe, expect, it } from 'vitest'
import type { Lesson } from '@/types'
import { CHAPTERS, LEVELS } from "@/data/outline"
import { EXERCISES_PER_CHAPTER, MIN_QUIZ_PER_CHAPTER } from '@/data/constants'
import { SAMPLE_QUERIES } from '@/data/sampleQueries'
import { LEVEL_TESTS } from '@/data/levelTests'
import { execute, grade } from '@/features/playground/engine'
import { openBankDemo } from '@/test/db'
import initSqlJs from 'sql.js'
import { loadBankDemo } from '@/data/bank-demo/seed'

const modules = import.meta.glob<{ default: Lesson }>('./ch*.ts', { eager: true })
const lessons = Object.values(modules).map((m) => m.default).sort((a, b) => a.id.localeCompare(b.id))

const PLACEHOLDER = /(sẽ cập nhật|đang cập nhật|TODO|lorem ipsum|placeholder|coming soon)/i

let pristine: Uint8Array
async function fresh() {
  if (!pristine) {
    const SQL = await initSqlJs()
    const d = new SQL.Database()
    loadBankDemo(d)
    pristine = d.export()
    d.close()
  }
  const SQL = await initSqlJs()
  const db = new SQL.Database(pristine)
  db.exec('PRAGMA foreign_keys = ON')
  return db
}

async function runOk(sql: string, label: string) {
  const db = await openBankDemo()
  const out = execute(db, sql)
  db.close()
  expect(out.error, `${label}\n${sql}`).toBeUndefined()
  return out
}

describe('Giáo trình', () => {
  it('có đủ các chương và khớp outline', () => {
    expect(lessons.map((l) => l.id)).toEqual(CHAPTERS.map((c) => c.id))
  })

  for (const lesson of lessons) {
    describe(lesson.id, () => {
      it('đủ cấu trúc 12 phần, không có placeholder', () => {
        expect(lesson.objectives.length).toBeGreaterThanOrEqual(3)
        expect(lesson.scenario.length).toBeGreaterThanOrEqual(1)
        expect(lesson.concepts.length).toBeGreaterThanOrEqual(4)
        expect(lesson.syntax.parts.length).toBeGreaterThanOrEqual(2)
        expect(lesson.examples.length).toBeGreaterThanOrEqual(2)
        expect(lesson.guided.steps.length).toBeGreaterThanOrEqual(2)
        expect(lesson.exercises.length).toBe(EXERCISES_PER_CHAPTER)
        expect(lesson.exercises.map((e) => e.difficulty)).toEqual(['basic', 'medium', 'challenge'])
        expect(lesson.mistakes.length).toBeGreaterThanOrEqual(2)
        expect(lesson.quiz.length).toBeGreaterThanOrEqual(MIN_QUIZ_PER_CHAPTER)
        expect(lesson.summary.length).toBeGreaterThanOrEqual(3)
        expect(lesson.terms.length).toBeGreaterThanOrEqual(3)
        expect(PLACEHOLDER.test(JSON.stringify(lesson))).toBe(false)
        for (const q of lesson.quiz) {
          expect(q.answer).toBeGreaterThanOrEqual(0)
          expect(q.answer).toBeLessThan(q.options.length)
          expect(q.explanation.length).toBeGreaterThan(10)
        }
        for (const e of lesson.exercises) {
          expect(e.id.startsWith(`${lesson.id}-`)).toBe(true)
          expect(e.explanation.length).toBeGreaterThan(20)
          expect(e.hint.length).toBeGreaterThan(5)
        }
      })

      it('mọi ví dụ, bước thực hành và khối mã chạy được trên SQLite', async () => {
        for (const ex of lesson.examples) {
          if (ex.staticResult) continue
          const out = await runOk(ex.sql, `Ví dụ "${ex.title}"`)
          if (!ex.mutates) expect(out.results.length, `Ví dụ "${ex.title}" không trả về bảng`).toBeGreaterThan(0)
        }
        for (const [i, s] of lesson.guided.steps.entries()) if (s.sql) await runOk(s.sql, `Bước ${i + 1}`)
        for (const b of lesson.concepts) if (b.type === 'code' && b.runnable) await runOk(b.sql, 'Khối mã khái niệm')
        for (const m of lesson.mistakes) if (m.right && !/^\s*--\s*KHÔNG CHẠY/.test(m.right)) await runOk(m.right, `Lỗi thường gặp "${m.title}" (bản đúng)`)
      })

      it('lời giải bài tập chạy được và tự chấm đạt', async () => {
        for (const e of lesson.exercises) {
          if (e.check.mode === 'self') continue
          const db = await fresh()
          const out = execute(db, e.solution)
          db.close()
          expect(out.error, `${e.id}\n${e.solution}`).toBeUndefined()
          if (e.check.mode === 'resultset') {
            const last = out.results[out.results.length - 1]
            expect(last, `${e.id} không trả về bảng`).toBeDefined()
            expect(last.values.length, `${e.id} trả về 0 dòng`).toBeGreaterThan(0)
          }
        }
      })
    })
  }
})

describe('Chấm bài', () => {
  it('lời giải tự chấm với chính nó luôn đạt ', async () => {
    const SQL = await initSqlJs()
    await fresh()
    const openFresh = () => {
      const db = new SQL.Database(pristine)
      db.exec('PRAGMA foreign_keys = ON')
      return db
    }
    for (const l of lessons)
      for (const e of l.exercises) {
        if (e.check.mode === 'self') continue
        const r = grade(openFresh, e.solution, e.solution, e.check)
        expect(r.pass, `${e.id}: ${r.message} ${r.error ?? ''}`).toBe(true)
      }
  })

  it('script có sẵn (starterSql) chạy được nhưng không đạt', async () => {
    const SQL = await initSqlJs()
    await fresh()
    const openFresh = () => new SQL.Database(pristine)
    for (const l of lessons)
      for (const e of l.exercises) {
        if (!e.starterSql) continue
        const db = openFresh()
        const out = execute(db, e.starterSql)
        db.close()
        expect(out.error, `${e.id}: starterSql lỗi`).toBeUndefined()
        expect(grade(openFresh, e.starterSql, e.solution, e.check).pass, `${e.id}: starterSql đã đạt sẵn`).toBe(false)
      }
  })

  it('phát hiện câu trả lời sai', async () => {
    const SQL = await initSqlJs()
    await fresh()
    const openFresh = () => new SQL.Database(pristine)
    const r = grade(openFresh, 'SELECT * FROM BRANCHES WHERE branch_id < 5', 'SELECT * FROM BRANCHES', { mode: 'resultset' })
    expect(r.pass).toBe(false)
    const r2 = grade(openFresh, 'SELECT branch_name FROM BRANCHES ORDER BY branch_id DESC', 'SELECT branch_name FROM BRANCHES ORDER BY branch_id', { mode: 'resultset', ordered: true })
    expect(r2.pass).toBe(false)
    expect(r2.message).toContain('thứ tự')
  })
})

describe('Truy vấn mẫu và kiểm tra cấp độ', () => {
  it('mọi truy vấn mẫu của Playground chạy được', async () => {
    for (const s of SAMPLE_QUERIES) await runOk(s.sql, s.title)
  })
  it('mỗi cấp độ có câu hỏi tổng hợp hợp lệ', () => {
    expect(LEVEL_TESTS.map((t) => t.levelId)).toEqual(LEVELS.map((l) => l.id))
    for (const t of LEVEL_TESTS) {
      expect(t.extraQuestions.length).toBeGreaterThanOrEqual(5)
      for (const q of t.extraQuestions) expect(q.answer).toBeLessThan(q.options.length)
    }
  })
})
