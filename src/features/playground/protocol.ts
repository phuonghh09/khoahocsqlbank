import type { ExecOutcome, ExerciseCheck } from '@/types'
import type { GradeResult } from './engine'

export interface TableSummary {
  name: string
  rowCount: number
  columns: { name: string; type: string; notNull: boolean; pk: boolean }[]
}

export type ExecResult = ExecOutcome & { truncated: boolean }

export type WorkerRequest = { id: number } & (
  | { type: 'init' }
  | { type: 'exec'; sql: string }
  | { type: 'isolated'; sql: string; maxRows?: number }
  | { type: 'grade'; learnerSql: string; solutionSql: string; check: ExerciseCheck }
  | { type: 'reset' }
  | { type: 'tables' }
)

export type WorkerPayload =
  | { kind: 'init' }
  | { kind: 'exec'; outcome: ExecResult }
  | { kind: 'grade'; result: GradeResult }
  | { kind: 'tables'; tables: TableSummary[] }

export type WorkerResponse = { id: number } & ({ ok: true; payload: WorkerPayload } | { ok: false; error: string })

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
export type RequestBody = DistributiveOmit<WorkerRequest, 'id'>
