import { useSettings } from '@/features/progress/settings'
import type { DbmsFilter } from '@/data/workplace'

const FILTERS: [DbmsFilter, string][] = [
  ['both', 'Cả hai'],
  ['oracle', 'Oracle'],
  ['sqlserver', 'SQL Server'],
]

/** Chọn hệ quản trị hiển thị ở trang Áp dụng vào công việc; lựa chọn được lưu trong Cài đặt. */
export function DbmsSwitch() {
  const { dbms, setDbms } = useSettings()
  return (
    <div className="inline-flex rounded-lg border border-slate-300 p-1 dark:border-slate-700" role="radiogroup" aria-label="Hệ quản trị hiển thị">
      {FILTERS.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={dbms === v} onClick={() => setDbms(v)} className={`btn px-3 py-1.5 ${dbms === v ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}>
          {l}
        </button>
      ))}
    </div>
  )
}
