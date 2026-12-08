import type { Database } from 'sql.js'
import { SCHEMA_SQL } from './schema'
import { generateBankDemo, INSERT_SQL, type BankDemoData } from './generator'

let cache: BankDemoData | null = null

/** Tạo schema và nạp toàn bộ dữ liệu giả lập BANK_DEMO vào một database sql.js rỗng. */
export function loadBankDemo(db: Database): void {
  cache ??= generateBankDemo()
  db.exec(SCHEMA_SQL)
  db.exec('BEGIN')
  const order: (keyof BankDemoData)[] = ['branches', 'customers', 'accounts', 'transactions', 'loans', 'repayments']
  for (const table of order) {
    const stmt = db.prepare(INSERT_SQL[table])
    for (const row of cache[table]) stmt.run(row)
    stmt.free()
  }
  db.exec('COMMIT')
}
