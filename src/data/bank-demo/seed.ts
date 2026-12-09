import type { Database } from 'sql.js'
import { SCHEMA_SQL } from './schema'
import { generateBankDemo, INSERT_SQL, type BankDemoData } from './generator'

let cache: BankDemoData | null = null
const BATCH = 2000

/** Tạo schema và nạp toàn bộ dữ liệu giả lập BANK_DEMO vào một database sql.js rỗng. */
export function loadBankDemo(db: Database): void {
  cache ??= generateBankDemo()
  db.exec(SCHEMA_SQL)
  db.exec('BEGIN')
  const order: (keyof BankDemoData)[] = ['branches', 'customers', 'accounts', 'transactions', 'loans', 'repayments', 'branchReports']
  for (const table of order) {
    const stmt = db.prepare(INSERT_SQL[table])
    for (const row of cache[table]) stmt.run(row)
    stmt.free()
  }
  // DAILY_BALANCES (~120.000 dòng) chỉ gồm số và ngày: nạp theo lô nhiều dòng một câu lệnh, nhanh hơn nhiều so với chạy từng dòng.
  const rows = cache.dailyBalances
  for (let i = 0; i < rows.length; i += BATCH) {
    const values = rows.slice(i, i + BATCH).map(([acc, day, bal]) => `(${acc},'${day}',${bal})`)
    db.exec(`INSERT INTO DAILY_BALANCES VALUES ${values.join(',')}`)
  }
  db.exec('COMMIT')
}
