import { describe, expect, it } from 'vitest'
import { execute } from '@/features/playground/engine'
import { openBankDemo } from '@/test/db'
import { CHECKLIST, PITFALLS, PRACTICES, SYNTAX_GROUPS, WORK_EXAMPLES } from './workplace'

describe('Trang Áp dụng vào công việc', () => {
  it.each(WORK_EXAMPLES.map((e) => [e.id, e] as const))('ví dụ %s: bản SQLite chạy được và có kết quả', async (_id, ex) => {
    const db = await openBankDemo()
    const out = execute(db, ex.sqlite)
    db.close()
    expect(out.error, ex.sqlite).toBeUndefined()
    const last = out.results.at(-1)
    expect(last?.values.length ?? 0, `${ex.title} không trả về dòng nào trên BANK_DEMO`).toBeGreaterThan(0)
  })

  it('mọi ví dụ đều có đủ bản Oracle, SQL Server và ghi chú thay đổi', () => {
    for (const ex of WORK_EXAMPLES) {
      expect(ex.oracle.trim(), ex.id).not.toBe('')
      expect(ex.sqlserver.trim(), ex.id).not.toBe('')
      expect(ex.changes.length, ex.id).toBeGreaterThan(0)
      expect(ex.oracle, `${ex.id}: Oracle không có LIMIT`).not.toMatch(/\bLIMIT\b/i)
      expect(ex.sqlserver, `${ex.id}: SQL Server không có LIMIT`).not.toMatch(/\bLIMIT\b/i)
    }
  })

  it('bảng đối chiếu không có ô trống và id không trùng', () => {
    const ids = new Set<string>()
    for (const g of SYNTAX_GROUPS) {
      expect(ids.has(g.id), g.id).toBe(false)
      ids.add(g.id)
      for (const r of g.rows) for (const k of ['task', 'sqlite', 'oracle', 'sqlserver'] as const) expect(r[k].trim(), `${g.id} / ${r.task} / ${k}`).not.toBe('')
    }
    expect(PITFALLS.length).toBeGreaterThan(0)
    expect(PRACTICES.length).toBeGreaterThan(0)
    expect(CHECKLIST.length).toBeGreaterThan(0)
  })
})
