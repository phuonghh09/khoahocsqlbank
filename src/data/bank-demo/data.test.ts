import { describe, expect, it } from 'vitest'
import { openBankDemo, rows } from '@/test/db'
import { generateBankDemo, REPORT_ERRORS } from './generator'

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

  it('DAILY_BALANCES: số dư 31/12 khớp ACCOUNTS.balance, không âm, đủ ngày', async () => {
    const db = await openBankDemo()
    const one = (sql: string) => rows(db, sql)[0][0]
    expect(one('SELECT COUNT(*) FROM DAILY_BALANCES')).toBeGreaterThan(100000)
    expect(one("SELECT MIN(balance_date) || ' ' || MAX(balance_date) FROM DAILY_BALANCES")).toBe('2025-10-01 2025-12-31')
    expect(one('SELECT COUNT(*) FROM DAILY_BALANCES WHERE balance < 0')).toBe(0)
    expect(one("SELECT COUNT(*) FROM DAILY_BALANCES d JOIN ACCOUNTS a ON a.account_id = d.account_id WHERE d.balance_date = '2025-12-31' AND d.balance <> a.balance")).toBe(0)
    // mỗi tài khoản có đúng một dòng cho mỗi ngày đang mở trong quý 4
    expect(
      one(`SELECT COUNT(*) FROM (
        SELECT a.account_id, COUNT(d.balance_date) AS n,
               CAST(julianday(MIN(COALESCE(a.close_date, '2025-12-31'), '2025-12-31')) - julianday(MAX(a.open_date, '2025-10-01')) AS INTEGER) + 1 AS expected
        FROM ACCOUNTS a LEFT JOIN DAILY_BALANCES d ON d.account_id = a.account_id
        WHERE COALESCE(a.close_date, '2025-12-31') >= '2025-10-01'
        GROUP BY a.account_id) WHERE n <> expected`),
    ).toBe(0)
  })

  it('BRANCH_REPORT_SUBMITTED: chỉ lệch đúng 4 chỗ có chủ đích', async () => {
    const db = await openBankDemo()
    const wrong = rows(
      db,
      `WITH thang(report_month, end_date, so_ngay) AS (VALUES ('2025-10','2025-10-31',31), ('2025-11','2025-11-30',30), ('2025-12','2025-12-31',31)),
      vnd AS (SELECT d.*, a.branch_id FROM DAILY_BALANCES d JOIN ACCOUNTS a ON a.account_id = d.account_id WHERE a.currency = 'VND'),
      dung AS (
        SELECT v.branch_id, t.report_month, 'SO_DU_CUOI_THANG' AS metric, SUM(v.balance) AS value FROM vnd v JOIN thang t ON v.balance_date = t.end_date GROUP BY 1, 2
        UNION ALL
        SELECT v.branch_id, t.report_month, 'SO_DU_BINH_QUAN', ROUND(SUM(v.balance) * 1.0 / t.so_ngay) FROM vnd v JOIN thang t ON substr(v.balance_date, 1, 7) = t.report_month GROUP BY 1, 2
        UNION ALL
        SELECT v.branch_id, t.report_month, 'SO_TK_CO_SO_DU', SUM(v.balance > 0) FROM vnd v JOIN thang t ON v.balance_date = t.end_date GROUP BY 1, 2)
      SELECT s.branch_id, s.report_month, s.metric FROM BRANCH_REPORT_SUBMITTED s
      LEFT JOIN dung d ON d.branch_id = s.branch_id AND d.report_month = s.report_month AND d.metric = s.metric
      WHERE d.value IS NULL OR ABS(d.value - s.value) > 0.5
      ORDER BY 2, 1, 3`,
    )
    const E = REPORT_ERRORS
    const usd = wrong.find((r) => r[1] === E.usdNotConverted.month && r[2] === E.usdNotConverted.metric)
    expect(usd, 'lỗi cộng thẳng USD').toBeDefined()
    expect(wrong).toEqual(
      [
        [E.countedZero.branchId, E.countedZero.month, E.countedZero.metric],
        [E.wrongCutoff.branchId, E.wrongCutoff.month, E.wrongCutoff.metric],
        [E.wrongDayCount.branchId, E.wrongDayCount.month, E.wrongDayCount.metric],
        usd,
      ].sort((a, b) => String(a![1]).localeCompare(String(b![1])) || Number(a![0]) - Number(b![0]) || String(a![2]).localeCompare(String(b![2]))),
    )
  })
})
