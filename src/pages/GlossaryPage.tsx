import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { GLOSSARY } from '@/data/glossary'
import { EmptyState, PageHeader } from '@/components/ui/primitives'
import type { GlossaryEntry } from '@/types'

const CATEGORIES: (GlossaryEntry['category'] | 'Tất cả')[] = ['Tất cả', 'SQL', 'Database', 'Ngân hàng', 'Bảo mật', 'Phân tích']
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()

export default function GlossaryPage() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('Tất cả')
  const list = useMemo(() => {
    const k = fold(q.trim())
    return GLOSSARY.filter((g) => (cat === 'Tất cả' || g.category === cat) && (!k || fold(`${g.term} ${g.meaning} ${g.example ?? ''}`).includes(k))).sort((a, b) => a.term.localeCompare(b.term, 'vi'))
  }, [q, cat])

  return (
    <div>
      <PageHeader eyebrow="Thuật ngữ" title="Từ điển SQL & ngân hàng" description={`${GLOSSARY.length} thuật ngữ được giải thích ngắn gọn, có ví dụ. Tìm kiếm không cần gõ dấu.`} />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <label htmlFor="glossary-search" className="sr-only">
            Tìm thuật ngữ
          </label>
          <input id="glossary-search" className="input pl-9" placeholder="Tìm thuật ngữ, ví dụ: khoa ngoai, DPD, JOIN…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo nhóm">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`btn px-3 py-1.5 ${cat === c ? 'bg-brand-600 text-white' : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-3 text-sm text-slate-500" aria-live="polite">
        {list.length} kết quả
      </p>
      {list.length === 0 ? (
        <EmptyState title="Không tìm thấy thuật ngữ phù hợp">Thử từ khóa khác hoặc chọn nhóm "Tất cả".</EmptyState>
      ) : (
        <dl className="grid gap-3 md:grid-cols-2">
          {list.map((g) => (
            <div key={g.term} className="card p-4">
              <dt className="flex items-start justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">{g.term}</span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[0.7rem] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{g.category}</span>
              </dt>
              <dd className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">{g.meaning}</dd>
              {g.example && <dd className="mt-2 rounded-lg bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">{g.example}</dd>}
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
