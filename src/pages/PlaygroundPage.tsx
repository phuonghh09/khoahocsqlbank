import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { BookMarked, Eraser, History, KeyRound, Link2, Play, RotateCcw, Table2 } from 'lucide-react'
import { PageHeader, Callout, ConfirmDialog, Loading, Badge } from '@/components/ui/primitives'
import { db } from '@/features/playground/dbClient'
import { detectMutation } from '@/features/playground/engine'
import { ResultPanel } from '@/features/playground/ResultPanel'
import type { ExecResult, TableSummary } from '@/features/playground/protocol'
import { usePlaygroundDraft } from '@/features/playground/draft'
import { useSettings } from '@/features/progress/settings'
import { useDbStatus } from '@/hooks/useDbStatus'
import { SAMPLE_QUERIES } from '@/data/sampleQueries'
import { TABLE_DOCS, ERD_TEXT, REFERENCE_DATE } from '@/data/bank-demo/schema'

const SqlEditor = lazy(() => import('@/features/playground/SqlEditor'))

type Tab = 'schema' | 'samples' | 'history'

export default function PlaygroundPage() {
  const { draft, setDraft, history, pushHistory, clearHistory } = usePlaygroundDraft()
  const confirmMutations = useSettings((s) => s.confirmMutations)
  const dbState = useDbStatus(true)
  const [outcome, setOutcome] = useState<ExecResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState<Tab>('schema')
  const [tables, setTables] = useState<TableSummary[]>([])
  const [selected, setSelected] = useState('CUSTOMERS')
  const [pendingMutation, setPendingMutation] = useState<string[] | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)

  const refreshTables = useCallback(() => {
    db.tables().then(setTables).catch(() => {})
  }, [])
  useEffect(() => {
    if (dbState.status === 'ready') refreshTables()
  }, [dbState.status, refreshTables])

  const execute = useCallback(async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const r = await db.exec(draft)
      setOutcome(r)
      pushHistory(draft, r.ok)
      if (r.changes > 0 || detectMutation(draft).length) {
        setDirty(true)
        refreshTables()
      }
    } catch (e) {
      setOutcome(null)
      setError(e instanceof Error ? e.message : String(e))
      setDirty(false)
    } finally {
      setBusy(false)
    }
  }, [draft, pushHistory, refreshTables])

  const run = useCallback(() => {
    if (!draft.trim()) return
    const kinds = detectMutation(draft)
    if (kinds.length && confirmMutations) setPendingMutation(kinds)
    else void execute()
  }, [draft, confirmMutations, execute])

  const reset = async () => {
    setConfirmReset(false)
    setBusy(true)
    try {
      await db.reset()
      setOutcome(null)
      setDirty(false)
      setNotice('Đã khôi phục database BANK_DEMO về dữ liệu gốc.')
      refreshTables()
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }

  const doc = useMemo(() => TABLE_DOCS.find((t) => t.name === selected), [selected])
  const live = tables.find((t) => t.name === selected)

  return (
    <div>
      <PageHeader
        eyebrow="SQL Playground"
        title="Phòng thực hành SQL"
        description={
          <>
            Viết và chạy SQL trên database giả lập <strong>BANK_DEMO</strong> (SQLite chạy ngay trong trình duyệt). Ngày tham chiếu của khóa học: <code className="inline-code">{REFERENCE_DATE}</code>.
          </>
        }
      />

      {dbState.status === 'error' && <Callout tone="error" title="Không khởi tạo được SQLite">{`${dbState.error ?? ''} — Hãy thử tải lại trang hoặc dùng trình duyệt mới hơn (Chrome, Edge, Firefox, Safari bản gần đây).`}</Callout>}
      {notice && (
        <div className="mb-4">
          <Callout tone="success">{notice}</Callout>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          <div className="card space-y-3 p-4">
            <Suspense fallback={<Loading label="Đang tải trình soạn thảo…" />}>
              <SqlEditor value={draft} onChange={setDraft} onRun={run} minHeight="220px" maxHeight="480px" />
            </Suspense>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn-primary" onClick={run} disabled={busy || dbState.status !== 'ready'}>
                <Play className="size-4" /> {busy ? 'Đang chạy…' : dbState.status === 'ready' ? 'Chạy' : 'Đang khởi tạo…'}
              </button>
              <button type="button" className="btn-secondary" onClick={() => { setDraft(''); setOutcome(null); setError(null) }}>
                <Eraser className="size-4" /> Xóa
              </button>
              <button type="button" className="btn-secondary" onClick={() => setConfirmReset(true)} disabled={busy}>
                <RotateCcw className="size-4" /> Khôi phục dữ liệu
              </button>
              <span className="ml-auto text-xs text-slate-500">Ctrl/⌘ + Enter để chạy · nhiều câu lệnh cách nhau bằng dấu ;</span>
            </div>
            {dirty && <Callout tone="warning" title="Database đã bị thay đổi">Bạn vừa chạy lệnh làm thay đổi dữ liệu/cấu trúc. Bấm “Khôi phục dữ liệu” để quay về dữ liệu gốc bất cứ lúc nào. Bài tập và ví dụ trong bài học luôn chạy trên dữ liệu gốc nên không bị ảnh hưởng.</Callout>}
          </div>

          <section aria-label="Kết quả truy vấn" className="min-h-24">
            {busy && !outcome && <Loading label="Đang chạy truy vấn…" />}
            {!busy && !outcome && !error && (
              <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center text-sm text-slate-500 dark:border-slate-700">
                Kết quả truy vấn sẽ hiển thị ở đây. Hãy thử một truy vấn mẫu ở khung bên phải.
              </div>
            )}
            <ResultPanel outcome={outcome} error={error} maxRows={500} />
          </section>
        </div>

        <aside className="card h-fit overflow-hidden xl:sticky xl:top-24">
          <div className="flex border-b border-slate-200 dark:border-slate-800" role="tablist" aria-label="Công cụ Playground">
            {(
              [
                ['schema', 'Cấu trúc', Table2],
                ['samples', 'Truy vấn mẫu', BookMarked],
                ['history', 'Lịch sử', History],
              ] as const
            ).map(([k, l, Icon]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`flex flex-1 items-center justify-center gap-1.5 px-2 py-2.5 text-xs font-medium ${tab === k ? 'border-b-2 border-brand-600 text-brand-700 dark:text-brand-300' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>
                <Icon className="size-4" /> {l}
              </button>
            ))}
          </div>
          <div className="max-h-[70vh] overflow-y-auto p-4">
            {tab === 'schema' && (
              <div className="space-y-3">
                <label htmlFor="table-select" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Chọn bảng
                </label>
                <select id="table-select" className="input" value={selected} onChange={(e) => setSelected(e.target.value)}>
                  {(tables.length ? tables.map((t) => t.name) : TABLE_DOCS.map((t) => t.name)).map((n) => (
                    <option key={n} value={n}>
                      {n} {tables.find((t) => t.name === n) ? `(${tables.find((t) => t.name === n)!.rowCount.toLocaleString('vi-VN')} dòng)` : ''}
                    </option>
                  ))}
                </select>
                {doc && <p className="text-sm text-slate-600 dark:text-slate-400">{doc.description}</p>}
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-sm dark:divide-slate-800 dark:border-slate-800">
                  {(doc?.columns ?? live?.columns.map((c) => ({ ...c, description: '', fk: undefined })) ?? []).map((c) => (
                    <li key={c.name} className="px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        {c.pk && <KeyRound className="size-3.5 text-gold-500" aria-label="Khóa chính" />}
                        {'fk' in c && c.fk && <Link2 className="size-3.5 text-brand-500" aria-label="Khóa ngoại" />}
                        <span className="font-mono text-xs font-semibold">{c.name}</span>
                        <span className="ml-auto font-mono text-[0.7rem] text-slate-400">{c.type}</span>
                      </div>
                      {c.description && <div className="mt-0.5 text-xs text-slate-500">{c.description}</div>}
                      {'fk' in c && c.fk && (
                        <div className="mt-0.5 text-xs text-brand-600 dark:text-brand-300">
                          → {c.fk.table}.{c.fk.column}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-secondary px-2.5 py-1.5 text-xs" onClick={() => setDraft(`SELECT *\nFROM ${selected}\nLIMIT 20;`)}>
                    Xem 20 dòng mẫu
                  </button>
                  <button type="button" className="btn-secondary px-2.5 py-1.5 text-xs" onClick={() => setDraft(`SELECT COUNT(*) AS so_dong\nFROM ${selected};`)}>
                    Đếm số dòng
                  </button>
                </div>
                <details className="text-xs">
                  <summary className="cursor-pointer font-medium text-slate-600 dark:text-slate-300">Sơ đồ quan hệ (ERD)</summary>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-50 p-2 font-mono text-[0.6rem] leading-4 dark:bg-slate-800">{ERD_TEXT}</pre>
                </details>
              </div>
            )}
            {tab === 'samples' && (
              <ul className="space-y-2">
                {SAMPLE_QUERIES.map((s) => (
                  <li key={s.id}>
                    <button type="button" onClick={() => setDraft(s.sql)} className="w-full rounded-xl border border-slate-200 p-3 text-left hover:border-brand-300 hover:bg-brand-50/50 dark:border-slate-800 dark:hover:bg-slate-800">
                      <Badge>{s.category}</Badge>
                      <div className="mt-1 text-sm font-medium">{s.title}</div>
                      <div className="text-xs text-slate-500">{s.description}</div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {tab === 'history' && (
              <div className="space-y-2">
                {history.length === 0 ? (
                  <p className="text-sm text-slate-500">Chưa có truy vấn nào. Các câu lệnh bạn chạy sẽ được lưu ở đây.</p>
                ) : (
                  <>
                    <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={clearHistory}>
                      Xóa lịch sử
                    </button>
                    {history.map((h, i) => (
                      <button key={i} type="button" onClick={() => setDraft(h.sql)} className="block w-full rounded-lg border border-slate-200 p-2 text-left hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800">
                        <div className="flex items-center justify-between text-[0.7rem] text-slate-500">
                          <span className={h.ok ? 'text-emerald-600' : 'text-rose-600'}>{h.ok ? 'Thành công' : 'Lỗi'}</span>
                          <time dateTime={h.at}>{new Date(h.at).toLocaleTimeString('vi-VN')}</time>
                        </div>
                        <pre className="mt-1 line-clamp-3 whitespace-pre-wrap font-mono text-xs">{h.sql}</pre>
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={pendingMutation !== null}
        title="Câu lệnh sẽ thay đổi dữ liệu"
        confirmLabel="Vẫn chạy"
        onCancel={() => setPendingMutation(null)}
        onConfirm={() => {
          setPendingMutation(null)
          void execute()
        }}
      >
        Câu lệnh có chứa <strong>{pendingMutation?.join(', ')}</strong>. Thay đổi chỉ áp dụng cho database demo trong trình duyệt của bạn và có thể khôi phục bằng nút “Khôi phục dữ liệu”. Hãy chắc chắn điều kiện WHERE đúng như bạn mong muốn.
      </ConfirmDialog>
      <ConfirmDialog open={confirmReset} title="Khôi phục dữ liệu gốc?" confirmLabel="Khôi phục" onCancel={() => setConfirmReset(false)} onConfirm={reset}>
        Mọi thay đổi bạn đã thực hiện trong Playground sẽ bị hủy và BANK_DEMO quay về dữ liệu gốc.
      </ConfirmDialog>
    </div>
  )
}
