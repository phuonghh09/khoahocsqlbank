import { useState, type ReactNode } from 'react'
import { Check, Copy, Play, SquareTerminal } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { usePlaygroundDraft } from '@/features/playground/draft'

const KEYWORDS = new Set(
  'SELECT FROM WHERE AND OR NOT IN IS NULL AS ON JOIN INNER LEFT RIGHT FULL OUTER CROSS GROUP BY ORDER HAVING LIMIT OFFSET DISTINCT ASC DESC CASE WHEN THEN ELSE END WITH UNION ALL INTERSECT EXCEPT EXISTS BETWEEN LIKE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE ALTER ADD COLUMN DROP INDEX VIEW PRIMARY KEY FOREIGN REFERENCES UNIQUE DEFAULT CHECK CONSTRAINT BEGIN COMMIT ROLLBACK TRANSACTION SAVEPOINT RELEASE GRANT REVOKE TO OVER PARTITION ROWS RANGE PRECEDING FOLLOWING CURRENT ROW UNBOUNDED EXPLAIN QUERY PLAN IF RENAME PRAGMA INTEGER REAL TEXT NUMERIC BLOB DECIMAL VARCHAR DATE BOOLEAN RECURSIVE TRUE FALSE CAST COLLATE NOCASE TOP FETCH FIRST NEXT ONLY USER ROLE PUBLIC TRIGGER AFTER BEFORE FOR EACH REPLACE'.split(' '),
)
const FUNCTIONS = new Set(
  'COUNT SUM AVG MIN MAX ROUND ABS UPPER LOWER TRIM LTRIM RTRIM LENGTH SUBSTR SUBSTRING REPLACE INSTR COALESCE NULLIF IFNULL IIF DATE TIME DATETIME JULIANDAY STRFTIME ROW_NUMBER RANK DENSE_RANK NTILE LAG LEAD FIRST_VALUE LAST_VALUE TOTAL GROUP_CONCAT PRINTF FORMAT CONCAT TYPEOF CAST TRUNC NVL DECODE TO_DATE TO_CHAR TO_NUMBER ADD_MONTHS LAST_DAY EXTRACT SYSDATE GETDATE DATEADD DATEDIFF EOMONTH DATEFROMPARTS CONVERT ISNULL LEN CHARINDEX TRY_CAST YEAR MONTH'.split(' '),
)

/** Tô màu cú pháp SQL đơn giản cho khối mã tĩnh. */
export function highlightSql(sql: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(--[^\n]*)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+|[^\sA-Za-z0-9_']+)/g
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(sql))) {
    const [tok, cmt, str, num, word] = m
    if (cmt) out.push(<span key={k++} className="sql-cmt">{tok}</span>)
    else if (str) out.push(<span key={k++} className="sql-str">{tok}</span>)
    else if (num) out.push(<span key={k++} className="sql-num">{tok}</span>)
    else if (word) {
      const up = word.toUpperCase()
      const nextChar = sql[re.lastIndex]
      if (FUNCTIONS.has(up) && nextChar === '(') out.push(<span key={k++} className="sql-fn">{tok}</span>)
      else if (KEYWORDS.has(up)) out.push(<span key={k++} className="sql-kw">{tok}</span>)
      else out.push(tok)
    } else out.push(tok)
  }
  return out
}

interface Props {
  sql: string
  caption?: string
  onRun?: () => void
  running?: boolean
  showPlayground?: boolean
  compact?: boolean
}

export function SqlCode({ sql, caption, onRun, running, showPlayground = true, compact }: Props) {
  const [copied, setCopied] = useState(false)
  const navigate = useNavigate()
  const setDraft = usePlaygroundDraft((s) => s.setDraft)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sql)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard bị chặn – bỏ qua */
    }
  }
  return (
    <figure className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white/60 px-3 py-1.5 dark:border-slate-800 dark:bg-slate-900">
        <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">{caption ?? 'SQL'}</span>
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={copy} className="btn-ghost px-2 py-1 text-xs" aria-label="Sao chép câu SQL">
            {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Đã chép' : 'Sao chép'}</span>
          </button>
          {showPlayground && (
            <button
              type="button"
              onClick={() => {
                setDraft(sql)
                navigate('/playground')
              }}
              className="btn-ghost px-2 py-1 text-xs"
              aria-label="Mở trong SQL Playground"
            >
              <SquareTerminal className="size-3.5" />
              <span className="hidden sm:inline">Playground</span>
            </button>
          )}
          {onRun && (
            <button type="button" onClick={onRun} disabled={running} className="btn-primary px-2.5 py-1 text-xs">
              <Play className="size-3.5" />
              {running ? 'Đang chạy…' : 'Chạy thử'}
            </button>
          )}
        </div>
      </div>
      <pre className={`overflow-x-auto px-4 font-mono text-[0.83rem] leading-6 text-slate-800 dark:text-slate-200 ${compact ? 'py-2' : 'py-3'}`}>
        <code>{highlightSql(sql)}</code>
      </pre>
    </figure>
  )
}
