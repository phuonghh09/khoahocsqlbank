/**
 * Logic thực thi SQL thuần (không phụ thuộc DOM/Worker) – dùng chung cho Web Worker và test Node.
 */
import type { Database } from 'sql.js'
import type { ExecOutcome, ExerciseCheck, QueryResultSet } from '@/types'

export const MAX_ROWS = 2000

/** Dịch thông báo lỗi SQLite sang gợi ý tiếng Việt dễ hiểu. */
export function explainError(message: string): string {
  const m = message.toLowerCase()
  const name = (re: RegExp) => message.match(re)?.[1] ?? ''
  if (m.includes('no such table'))
    return `Không tìm thấy bảng "${name(/no such table: (\S+)/i)}". Kiểm tra lại chính tả. Các bảng có sẵn: BRANCHES, CUSTOMERS, ACCOUNTS, TRANSACTIONS, LOANS, REPAYMENTS.`
  if (m.includes('no such column'))
    return `Không tìm thấy cột "${name(/no such column: (\S+)/i)}". Kiểm tra tên cột trong khung "Cấu trúc bảng", hoặc kiểm tra bí danh bảng (vd: c.full_name) có đúng không.`
  if (m.includes('ambiguous column name'))
    return `Tên cột "${name(/ambiguous column name: (\S+)/i)}" xuất hiện ở nhiều bảng trong câu JOIN. Hãy ghi rõ tên bảng hoặc bí danh phía trước, ví dụ: c.branch_id.`
  if (m.includes('incomplete input')) return 'Câu lệnh chưa hoàn chỉnh: có thể thiếu dấu đóng ngoặc ")", thiếu dấu nháy đơn đóng chuỗi, hoặc câu bị cắt giữa chừng.'
  if (m.includes('unrecognized token')) return 'Có ký tự không hợp lệ. Thường do dùng dấu nháy kép/nháy cong (“ ” ‘ ’) thay cho dấu nháy đơn thẳng \' khi viết chuỗi.'
  if (m.includes('syntax error')) {
    const near = name(/near "([^"]*)"/i)
    return `Lỗi cú pháp${near ? ` gần "${near}"` : ''}. Kiểm tra thứ tự mệnh đề (SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT), dấu phẩy giữa các cột, và từ khóa viết đúng.`
  }
  if (m.includes('misuse of aggregate'))
    return 'Dùng hàm tổng hợp (COUNT, SUM, AVG...) sai chỗ. Không đặt hàm tổng hợp trong WHERE — hãy dùng HAVING sau GROUP BY.'
  if (m.includes('group by clause is required before having') || m.includes('having clause on a non-aggregate'))
    return 'HAVING dùng để lọc nhóm, cần đi sau GROUP BY. Nếu muốn lọc từng dòng, hãy dùng WHERE.'
  if (m.includes('no such function'))
    return `SQLite không có hàm "${name(/no such function: (\S+)/i)}". Một số hàm khác nhau giữa các hệ quản trị (vd: SQLite dùng SUBSTR, || để nối chuỗi, STRFTIME cho ngày giờ).`
  if (m.includes('foreign key constraint failed'))
    return 'Vi phạm khóa ngoại: giá trị bạn nhập không tồn tại ở bảng cha, hoặc bạn đang xóa một dòng mà bảng khác vẫn tham chiếu tới.'
  if (m.includes('unique constraint failed'))
    return `Vi phạm ràng buộc UNIQUE/khóa chính ở cột ${name(/failed: (\S+)/i)}: giá trị này đã tồn tại.`
  if (m.includes('not null constraint failed')) return `Cột ${name(/failed: (\S+)/i)} không được để trống (NOT NULL).`
  if (m.includes('check constraint failed')) return 'Giá trị không thỏa điều kiện CHECK của bảng (ví dụ trạng thái không nằm trong danh sách cho phép, hoặc số tiền ≤ 0).'
  if (m.includes('already exists')) return 'Đối tượng (bảng/index) với tên này đã tồn tại. Dùng tên khác, hoặc thêm IF NOT EXISTS.'
  if (m.includes('selects to the left and right of') || m.includes('do not have the same number of result columns'))
    return 'Hai vế của UNION/INTERSECT/EXCEPT phải có cùng số cột.'
  if (m.includes('cannot start a transaction within a transaction')) return 'Đang có một transaction mở. Hãy COMMIT hoặc ROLLBACK trước khi BEGIN lần nữa.'
  if (m.includes('cannot commit') || m.includes('cannot rollback')) return 'Không có transaction nào đang mở để COMMIT/ROLLBACK. Hãy BEGIN trước.'
  if (m.includes('interrupted') || m.includes('timeout')) return 'Truy vấn chạy quá lâu và đã bị dừng. Hãy thêm điều kiện lọc hoặc kiểm tra JOIN có thiếu điều kiện ON không.'
  return 'Kiểm tra lại cú pháp, tên bảng và tên cột. Có thể đối chiếu với cấu trúc bảng ở tab "Cấu trúc" trong Playground.'
}

/** Phát hiện câu lệnh có thể thay đổi dữ liệu hoặc cấu trúc. */
export function detectMutation(sql: string): string[] {
  const stripped = sql
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''")
  const found = new Set<string>()
  const re = /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|REPLACE|TRUNCATE)\b/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(stripped))) found.add(m[1].toUpperCase())
  return [...found]
}

/** Thực thi một hoặc nhiều câu lệnh SQL, trả về kết quả của mọi câu có trả dòng. */
export function execute(db: Database, sql: string, maxRows = MAX_ROWS): ExecOutcome & { truncated: boolean } {
  const start = performance.now()
  const results: QueryResultSet[] = []
  let statementCount = 0
  let truncated = false
  const totalChanges = () => (db.exec('SELECT total_changes()')[0].values[0][0] as number) ?? 0
  const before = totalChanges()
  try {
    for (const stmt of db.iterateStatements(sql)) {
      statementCount++
      try {
        const columns = stmt.getColumnNames()
        const values: QueryResultSet['values'] = []
        while (stmt.step()) {
          if (values.length >= maxRows) {
            truncated = true
            break
          }
          values.push(stmt.get() as QueryResultSet['values'][number])
        }
        if (columns.length) results.push({ columns, values })
      } finally {
        stmt.free()
      }
    }
    return { ok: true, results, changes: totalChanges() - before, timeMs: performance.now() - start, statementCount, truncated }
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e)
    return { ok: false, results, changes: totalChanges() - before, timeMs: performance.now() - start, error, errorHint: explainError(error), statementCount, truncated }
  }
}

/* --------------------------------- Chấm bài -------------------------------- */

export interface GradeResult {
  pass: boolean
  message: string
  learner?: QueryResultSet
  expected?: QueryResultSet
  error?: string
  errorHint?: string
}

const normValue = (v: unknown): string => {
  if (v === null || v === undefined) return '∅'
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Math.round(v * 1e4) / 1e4)
  if (v instanceof Uint8Array) return `blob:${v.length}`
  const s = String(v)
  // số dạng chuỗi (vd. '12.50') vẫn coi là bằng 12.5
  if (/^-?\d+(\.\d+)?$/.test(s)) return normValue(Number(s))
  return s
}

const rowKey = (row: unknown[]) => row.map(normValue).join('\u0001')

export function compareResults(learner: QueryResultSet | undefined, expected: QueryResultSet | undefined, ordered = false): { pass: boolean; message: string } {
  if (!expected) return { pass: false, message: 'Lời giải không trả về kết quả (lỗi nội dung bài tập).' }
  if (!learner) return { pass: false, message: 'Câu lệnh của bạn không trả về bảng kết quả nào. Bài này cần một câu SELECT.' }
  if (learner.columns.length !== expected.columns.length)
    return { pass: false, message: `Số cột chưa đúng: bạn trả về ${learner.columns.length} cột, kết quả kỳ vọng có ${expected.columns.length} cột (${expected.columns.join(', ')}).` }
  if (learner.values.length !== expected.values.length)
    return { pass: false, message: `Số dòng chưa đúng: bạn trả về ${learner.values.length} dòng, kết quả kỳ vọng có ${expected.values.length} dòng. Kiểm tra lại điều kiện lọc/nhóm.` }
  const a = learner.values.map(rowKey)
  const b = expected.values.map(rowKey)
  if (ordered) {
    const idx = a.findIndex((r, i) => r !== b[i])
    if (idx === -1) return { pass: true, message: 'Chính xác! Kết quả và thứ tự sắp xếp khớp với lời giải.' }
    const sameSet = [...a].sort().join('\n') === [...b].sort().join('\n')
    return {
      pass: false,
      message: sameSet ? 'Dữ liệu đúng nhưng thứ tự sắp xếp chưa đúng. Kiểm tra lại ORDER BY.' : `Dòng thứ ${idx + 1} chưa khớp với kết quả kỳ vọng. Kiểm tra giá trị hoặc thứ tự các cột.`,
    }
  }
  const sa = [...a].sort()
  const sb = [...b].sort()
  const diff = sa.findIndex((r, i) => r !== sb[i])
  if (diff === -1) return { pass: true, message: 'Chính xác! Tập kết quả của bạn khớp với lời giải.' }
  return { pass: false, message: 'Số dòng và số cột đã đúng nhưng một số giá trị chưa khớp. Kiểm tra điều kiện lọc, phép tính hoặc thứ tự các cột.' }
}

/**
 * Chấm bài: mỗi bên chạy trên một bản sao database sạch (openFresh), nên thao tác
 * trước đó của người học không ảnh hưởng tới kết quả.
 */
export function grade(openFresh: () => Database, learnerSql: string, solutionSql: string, check: ExerciseCheck): GradeResult {
  if (check.mode === 'self') return { pass: true, message: 'Bài tự luận – hãy đối chiếu với đáp án mẫu.' }
  const run = (sql: string) => {
    const db = openFresh()
    try {
      const out = execute(db, sql)
      if (!out.ok) return { out, final: undefined }
      if (check.mode === 'state') {
        const v = execute(db, check.verifySql)
        return { out, final: v.results[v.results.length - 1] }
      }
      return { out, final: out.results[out.results.length - 1] }
    } finally {
      db.close()
    }
  }
  if (!learnerSql.trim()) return { pass: false, message: 'Bạn chưa nhập câu SQL.' }
  const mine = run(learnerSql)
  if (!mine.out.ok) return { pass: false, message: 'Câu lệnh bị lỗi khi chạy.', error: mine.out.error, errorHint: mine.out.errorHint }
  const expected = run(solutionSql)
  const cmp = compareResults(mine.final, expected.final, check.mode === 'resultset' ? check.ordered : false)
  return { ...cmp, learner: preview(mine.final), expected: preview(expected.final) }
}

const preview = (r?: QueryResultSet): QueryResultSet | undefined => (r ? { columns: r.columns, values: r.values.slice(0, 50) } : undefined)
