import type { QueryResultSet } from '@/types'

const isNumeric = (v: unknown) => typeof v === 'number'

const fmt = (v: unknown) => {
  if (v === null || v === undefined) return null
  if (typeof v === 'number') {
    if (Number.isInteger(v)) return Math.abs(v) >= 10000 ? v.toLocaleString('vi-VN') : String(v)
    return v.toLocaleString('vi-VN', { maximumFractionDigits: 4 })
  }
  if (v instanceof Uint8Array) return `[BLOB ${v.length} byte]`
  return String(v)
}

interface Props {
  result: QueryResultSet
  maxRows?: number
  dense?: boolean
  caption?: string
}

/** Bảng kết quả truy vấn: header dính, số căn phải, NULL hiển thị rõ, cuộn ngang trên màn hình nhỏ. */
export function ResultTable({ result, maxRows = 200, dense, caption }: Props) {
  const rows = result.values.slice(0, maxRows)
  const numericCol = result.columns.map((_, ci) => rows.length > 0 && rows.every((r) => r[ci] === null || isNumeric(r[ci])))
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
      {caption && <div className="border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">{caption}</div>}
      <div className="max-h-[420px] overflow-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-800">
            <tr>
              <th scope="col" className="w-10 px-2 py-2 text-right text-xs font-medium text-slate-400">
                #
              </th>
              {result.columns.map((c, i) => (
                <th key={i} scope="col" className={`whitespace-nowrap px-3 py-2 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 ${numericCol[i] ? 'text-right' : ''}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
            {rows.map((r, ri) => (
              <tr key={ri} className="hover:bg-brand-50/60 dark:hover:bg-slate-800/60">
                <td className="px-2 text-right text-xs text-slate-400">{ri + 1}</td>
                {r.map((v, ci) => {
                  const f = fmt(v)
                  return (
                    <td key={ci} className={`whitespace-nowrap px-3 ${dense ? 'py-1' : 'py-1.5'} ${numericCol[ci] ? 'text-right tabular-nums' : ''}`}>
                      {f === null ? <span className="rounded bg-slate-100 px-1 text-xs italic text-slate-400 dark:bg-slate-800">NULL</span> : <span className={typeof v === 'string' && v !== v.trim() ? 'whitespace-pre bg-amber-50 dark:bg-amber-900/20' : ''}>{f}</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={result.columns.length + 1} className="px-3 py-6 text-center text-sm text-slate-500">
                  Truy vấn chạy thành công nhưng không có dòng nào thỏa điều kiện.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {result.values.length > maxRows && (
        <div className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          Đang hiển thị {maxRows.toLocaleString('vi-VN')} / {result.values.length.toLocaleString('vi-VN')} dòng.
        </div>
      )}
    </div>
  )
}
