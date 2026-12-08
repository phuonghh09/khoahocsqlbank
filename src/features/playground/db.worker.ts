/// <reference lib="webworker" />
/**
 * Web Worker giữ database SQLite (sql.js) để truy vấn nặng không làm treo giao diện.
 * - working: database Playground (người học có thể thay đổi, reset được).
 * - pristine: ảnh chụp dữ liệu gốc; mọi lần chấm bài / chạy ví dụ dùng bản sao sạch từ đây.
 */
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'
// File wasm của SQLite được nhúng thẳng vào bundle (base64, xem plugin sqlWasmInline trong vite.config.ts)
// để toàn bộ app nằm trong 1 file HTML.
import wasmBase64 from 'virtual:sql-wasm'
import { loadBankDemo } from '@/data/bank-demo/seed'
import { execute, grade } from './engine'
import type { WorkerPayload, WorkerRequest, WorkerResponse, TableSummary } from './protocol'

let SQL: SqlJsStatic
let pristine: Uint8Array
let working: Database

const openFresh = () => {
  const db = new SQL.Database(pristine)
  db.exec('PRAGMA foreign_keys = ON')
  return db
}

async function init() {
  if (working) return
  const bin = atob(wasmBase64)
  const wasmBinary = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) wasmBinary[i] = bin.charCodeAt(i)
  SQL = await initSqlJs({ wasmBinary: wasmBinary.buffer })
  const db = new SQL.Database()
  loadBankDemo(db)
  pristine = db.export()
  db.close()
  working = openFresh()
}

function listTables(db: Database): TableSummary[] {
  const names = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")
  if (!names.length) return []
  return names[0].values.map(([name]) => {
    const n = String(name)
    const cols = db.exec(`PRAGMA table_info("${n.replace(/"/g, '""')}")`)
    const count = db.exec(`SELECT COUNT(*) FROM "${n.replace(/"/g, '""')}"`)[0].values[0][0] as number
    return {
      name: n,
      rowCount: count,
      columns: (cols[0]?.values ?? []).map((c) => ({ name: String(c[1]), type: String(c[2]), notNull: c[3] === 1, pk: Number(c[5]) > 0 })),
    }
  })
}

self.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  const req = e.data
  const reply = (payload: WorkerPayload) => self.postMessage({ id: req.id, ok: true, payload } satisfies WorkerResponse)
  try {
    await init()
    switch (req.type) {
      case 'init':
        return reply({ kind: 'init' })
      case 'exec':
        return reply({ kind: 'exec', outcome: execute(working, req.sql) })
      case 'isolated': {
        const db = openFresh()
        try {
          return reply({ kind: 'exec', outcome: execute(db, req.sql, req.maxRows) })
        } finally {
          db.close()
        }
      }
      case 'grade':
        return reply({ kind: 'grade', result: grade(openFresh, req.learnerSql, req.solutionSql, req.check) })
      case 'reset':
        working.close()
        working = openFresh()
        return reply({ kind: 'init' })
      case 'tables':
        return reply({ kind: 'tables', tables: listTables(working) })
    }
  } catch (err) {
    self.postMessage({ id: req.id, ok: false, error: err instanceof Error ? err.message : String(err) } satisfies WorkerResponse)
  }
}
