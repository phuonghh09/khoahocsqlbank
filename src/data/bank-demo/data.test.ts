import { describe, expect, it } from 'vitest'
import { openBankDemo, rows } from '@/test/db'
import { generateBankDemo } from './generator'

describe('BANK_DEMO', () => {
  it('sinh dữ liệu tất định', () => {
    const a = generateBankDemo()
    const b = generateBankDemo()
    expect(JSON.stringify(a.transactions.slice(0, 50))).toBe(JSON.stringify(b.transactions.slice(0, 50)))
  })

  it('có đúng quy mô bảng', async () => {
    const db = await openBankDemo()
    const count = (t: string) => rows(db, `SELECT COUNT(*) FROM ${t}`)[0][0]
    expect(count('BRANCHES')).toBe(20)
    expect(count('CUSTOMERS')).toBe(1000)
    expect(count('ACCOUNTS')).toBe(1500)
    expect(count('TRANSACTIONS')).toBe(10000)
    expect(count('LOANS')).toBe(500)
    const rep = count('REPAYMENTS') as number
    expect(rep).toBeGreaterThan(1500)
    expect(rep).toBeLessThan(2600)
  })

  it('khóa ngoại hợp lệ', async () => {
    const db = await openBankDemo()
    expect(rows(db, 'PRAGMA foreign_key_check')).toEqual([])
  })

  it('giao dịch nằm trong khoảng hoạt động của tài khoản', async () => {
    const db = await openBankDemo()
    const bad = rows(db, `SELECT COUNT(*) FROM TRANSACTIONS t JOIN ACCOUNTS a ON a.account_id = t.account_id
      WHERE DATE(t.txn_time) < a.open_date OR (a.close_date IS NOT NULL AND DATE(t.txn_time) > a.close_date)`)[0][0]
    expect(bad).toBe(0)
  })
})
