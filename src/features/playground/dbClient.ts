/**
 * Client giao tiếp với Web Worker SQLite. Có timeout: truy vấn chạy quá lâu sẽ bị dừng
 * bằng cách hủy worker và khởi tạo lại, giao diện không bị treo.
 */
// Worker được nhúng inline (blob URL) để chạy được cả khi mở file HTML trực tiếp.
import DbWorker from './db.worker?worker&inline'
import type { ExerciseCheck } from '@/types'
import type { GradeResult } from './engine'
import type { ExecResult, RequestBody, TableSummary, WorkerPayload, WorkerResponse } from './protocol'

export const QUERY_TIMEOUT_MS = 8000
const INIT_TIMEOUT_MS = 30000

type Status = 'idle' | 'loading' | 'ready' | 'error'
type Listener = (s: Status, error?: string) => void

export class TimeoutError extends Error {}

class DbClient {
  private worker: Worker | null = null
  private seq = 0
  private pending = new Map<number, { resolve: (p: WorkerPayload) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>()
  private readyPromise: Promise<void> | null = null
  status: Status = 'idle'
  lastError?: string
  /** Tăng mỗi khi database Playground bị khởi tạo lại (reset/timeout). */
  generation = 0
  private listeners = new Set<Listener>()

  subscribe(fn: Listener) {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }

  private setStatus(s: Status, error?: string) {
    this.status = s
    this.lastError = error
    this.listeners.forEach((l) => l(s, error))
  }

  private spawn() {
    this.worker = new DbWorker()
    this.worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const p = this.pending.get(e.data.id)
      if (!p) return
      clearTimeout(p.timer)
      this.pending.delete(e.data.id)
      if (e.data.ok) p.resolve(e.data.payload)
      else p.reject(new Error(e.data.error))
    }
    this.worker.onerror = (e) => {
      this.setStatus('error', e.message || 'Không khởi động được SQLite trong trình duyệt.')
    }
  }

  private send(body: RequestBody, timeout: number): Promise<WorkerPayload> {
    if (!this.worker) this.spawn()
    const id = ++this.seq
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        this.restart()
        reject(new TimeoutError(`Truy vấn chạy quá ${timeout / 1000} giây nên đã bị dừng. Database Playground đã được khởi tạo lại về dữ liệu gốc.`))
      }, timeout)
      this.pending.set(id, { resolve, reject, timer })
      this.worker!.postMessage({ ...body, id })
    })
  }

  /** Hủy worker hiện tại (vd. do timeout) và khởi tạo lại. */
  private restart() {
    this.worker?.terminate()
    this.worker = null
    this.pending.forEach((p) => {
      clearTimeout(p.timer)
      p.reject(new Error('Worker đã được khởi tạo lại.'))
    })
    this.pending.clear()
    this.readyPromise = null
    this.generation++
    this.ready().catch(() => {})
  }

  ready(): Promise<void> {
    if (!this.readyPromise) {
      this.setStatus('loading')
      this.readyPromise = this.send({ type: 'init' }, INIT_TIMEOUT_MS).then(
        () => this.setStatus('ready'),
        (e: Error) => {
          this.readyPromise = null
          this.setStatus('error', e.message)
          throw e
        },
      )
    }
    return this.readyPromise
  }

  async exec(sql: string): Promise<ExecResult> {
    await this.ready()
    const p = await this.send({ type: 'exec', sql }, QUERY_TIMEOUT_MS)
    if (p.kind !== 'exec') throw new Error('Phản hồi không hợp lệ')
    return p.outcome
  }

  async isolated(sql: string, maxRows?: number): Promise<ExecResult> {
    await this.ready()
    const p = await this.send({ type: 'isolated', sql, maxRows }, QUERY_TIMEOUT_MS)
    if (p.kind !== 'exec') throw new Error('Phản hồi không hợp lệ')
    return p.outcome
  }

  async grade(learnerSql: string, solutionSql: string, check: ExerciseCheck): Promise<GradeResult> {
    await this.ready()
    const p = await this.send({ type: 'grade', learnerSql, solutionSql, check }, QUERY_TIMEOUT_MS * 2)
    if (p.kind !== 'grade') throw new Error('Phản hồi không hợp lệ')
    return p.result
  }

  async reset(): Promise<void> {
    await this.ready()
    await this.send({ type: 'reset' }, INIT_TIMEOUT_MS)
    this.generation++
  }

  async tables(): Promise<TableSummary[]> {
    await this.ready()
    const p = await this.send({ type: 'tables' }, QUERY_TIMEOUT_MS)
    if (p.kind !== 'tables') throw new Error('Phản hồi không hợp lệ')
    return p.tables
  }
}

export const db = new DbClient()
