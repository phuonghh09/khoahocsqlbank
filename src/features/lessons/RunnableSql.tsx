import { useCallback, useEffect, useState } from 'react'
import { SqlCode } from '@/components/ui/SqlCode'
import { Loading } from '@/components/ui/primitives'
import { db } from '@/features/playground/dbClient'
import { ResultPanel } from '@/features/playground/ResultPanel'
import type { ExecResult } from '@/features/playground/protocol'

interface Props {
  sql: string
  caption?: string
  /** Tự động chạy để hiển thị "kết quả mong đợi" ngay khi mở bài. */
  autoRun?: boolean
  maxRows?: number
}

/**
 * Khối SQL chạy được: luôn chạy trên bản sao database sạch (isolated), nên kết quả
 * hiển thị trong bài học luôn khớp với dữ liệu gốc của BANK_DEMO.
 */
export function RunnableSql({ sql, caption, autoRun = false, maxRows = 10 }: Props) {
  const [outcome, setOutcome] = useState<ExecResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const run = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      setOutcome(await db.isolated(sql, 500))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }, [sql])

  useEffect(() => {
    if (autoRun) void run()
  }, [autoRun, run])

  return (
    <div className="space-y-2">
      <SqlCode sql={sql} caption={caption} onRun={run} running={busy} />
      {busy && !outcome && <Loading label="Đang chạy trên BANK_DEMO…" />}
      {(outcome || error) && <ResultPanel outcome={outcome} error={error} maxRows={maxRows} />}
    </div>
  )
}
