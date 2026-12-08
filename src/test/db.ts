import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'
import { loadBankDemo } from '@/data/bank-demo/seed'

let SQL: SqlJsStatic | null = null
let pristine: Uint8Array | null = null

/** Mở một bản sao BANK_DEMO sạch (dùng trong test chạy trên Node). */
export async function openBankDemo(): Promise<Database> {
  SQL ??= await initSqlJs()
  if (!pristine) {
    const db = new SQL.Database()
    loadBankDemo(db)
    pristine = db.export()
    db.close()
  }
  const db = new SQL.Database(pristine)
  db.exec('PRAGMA foreign_keys = ON')
  return db
}

export function rows(db: Database, sql: string) {
  const r = db.exec(sql)
  return r.length ? r[r.length - 1].values : []
}
