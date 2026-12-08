import { CheckCircle2, Clock, Rows3 } from 'lucide-react'
import { ResultTable } from '@/components/ui/ResultTable'
import { Callout } from '@/components/ui/primitives'
import type { ExecResult } from './protocol'

interface Props {
  outcome: ExecResult | null
  error?: string | null
  maxRows?: number
  showAllSets?: boolean
}

/** Hiển thị kết quả thực thi: lỗi dễ hiểu, nhiều tập kết quả, số dòng, thời gian, số dòng bị thay đổi. */
export function ResultPanel({ outcome, error, maxRows = 200, showAllSets = true }: Props) {
  if (error) return <Callout tone="error" title="Không chạy được truy vấn">{error}</Callout>
  if (!outcome) return null
  const sets = showAllSets ? outcome.results : outcome.results.slice(-1)
  return (
    <div className="space-y-3" aria-live="polite">
      {!outcome.ok && (
        <Callout tone="error" title="Lỗi SQL">
          <div className="font-mono text-xs opacity-80">{outcome.error}</div>
          <div className="mt-1.5">💡 {outcome.errorHint}</div>
          {outcome.statementCount > 1 && <div className="mt-1 text-xs opacity-80">Lỗi xảy ra ở câu lệnh thứ {outcome.statementCount}. Các câu trước đó (nếu có) đã được thực thi.</div>}
        </Callout>
      )}
      {outcome.ok && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="size-3.5" /> Thành công
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" /> {outcome.timeMs < 1 ? '< 1' : outcome.timeMs.toFixed(1)} ms
          </span>
          {outcome.statementCount > 1 && <span>{outcome.statementCount} câu lệnh</span>}
          {outcome.results.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <Rows3 className="size-3.5" /> {outcome.results[outcome.results.length - 1].values.length.toLocaleString('vi-VN')}
              {outcome.truncated ? '+' : ''} dòng
            </span>
          )}
          {outcome.changes > 0 && <span className="font-medium text-amber-700 dark:text-amber-400">{outcome.changes.toLocaleString('vi-VN')} dòng bị thay đổi</span>}
        </div>
      )}
      {outcome.truncated && <Callout tone="info">Kết quả quá lớn nên chỉ lấy tối đa 2.000 dòng đầu tiên. Hãy thêm WHERE hoặc LIMIT để thu hẹp kết quả.</Callout>}
      {sets.map((r, i) => (
        <ResultTable key={i} result={r} maxRows={maxRows} caption={sets.length > 1 ? `Kết quả ${i + 1}` : undefined} />
      ))}
      {outcome.ok && outcome.results.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 px-4 py-5 text-center text-sm text-slate-500 dark:border-slate-700">
          Câu lệnh đã chạy xong và không trả về bảng kết quả{outcome.changes > 0 ? ` (đã thay đổi ${outcome.changes} dòng)` : ''}.
        </div>
      )}
    </div>
  )
}
