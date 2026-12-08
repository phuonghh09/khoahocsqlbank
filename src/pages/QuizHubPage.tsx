import { Link } from 'react-router-dom'
import { ClipboardCheck, GraduationCap, ListChecks } from 'lucide-react'
import { LEVELS, chaptersOfLevel } from '@/data/outline'
import { useProgress } from '@/features/progress/store'
import { FINAL_EXAM_SIZE, FINAL_PASS, LEVEL_PASS } from '@/features/quiz/compose'
import { PageHeader } from '@/components/ui/primitives'
import { LEVEL_COLOR } from '@/features/curriculum/levelColors'

export default function QuizHubPage() {
  const quizzes = useProgress((s) => s.quizzes)
  const fe = quizzes['final-exam']
  const pctOf = (k: string) => (quizzes[k] ? Math.round((quizzes[k].best / quizzes[k].total) * 100) : null)

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Kiểm tra" title="Quiz & bài kiểm tra" description="Kiểm tra nhanh sau mỗi chương, bài kiểm tra tổng hợp sau mỗi cấp độ và bài đánh giá cuối khóa. Điểm cao nhất của bạn được lưu lại." />

      <Link to="/quiz/final-exam" className="card flex flex-col gap-4 bg-gradient-to-r from-brand-700 to-brand-900 p-6 text-white sm:flex-row sm:items-center">
        <GraduationCap className="size-10 text-gold-400" />
        <div className="flex-1">
          <div className="text-lg font-bold">Bài đánh giá cuối khóa</div>
          <div className="text-sm text-brand-100">{FINAL_EXAM_SIZE} câu hỏi ngẫu nhiên trải đều {LEVELS.length} cấp độ · Đạt khi ≥ {FINAL_PASS}%</div>
        </div>
        <div className="text-sm font-medium">{fe ? `Cao nhất: ${fe.best}/${fe.total}` : 'Chưa làm'}</div>
      </Link>

      <div className="grid gap-5 lg:grid-cols-2">
        {LEVELS.map((l) => {
          const lk = `level-${l.id}`
          const lp = pctOf(lk)
          return (
            <section key={l.id} className="card overflow-hidden">
              <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                <span className={`rounded-lg px-2 py-1 text-xs font-bold ${LEVEL_COLOR[l.color].soft}`}>L{String(l.number).padStart(2, '0')}</span>
                <h2 className="flex-1 font-semibold">{l.title}</h2>
              </div>
              <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                {chaptersOfLevel(l.id).map((ch) => {
                  const p = pctOf(ch.id)
                  return (
                    <li key={ch.id}>
                      <Link to={`/quiz/${ch.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-brand-50/50 dark:hover:bg-slate-800/50">
                        <ListChecks className="size-4 text-slate-400" />
                        <span className="flex-1">
                          Chương {ch.number}. {ch.title}
                        </span>
                        <span className={`tabular-nums ${p === null ? 'text-slate-400' : p >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>{p === null ? '—' : `${p}%`}</span>
                      </Link>
                    </li>
                  )
                })}
                <li>
                  <Link to={`/quiz/${lk}`} className="flex items-center gap-3 bg-slate-50 px-4 py-3 font-medium hover:bg-brand-50 dark:bg-slate-900/60 dark:hover:bg-slate-800">
                    <ClipboardCheck className="size-4 text-brand-600 dark:text-brand-300" />
                    <span className="flex-1">Kiểm tra tổng hợp Level {String(l.number).padStart(2, '0')}</span>
                    <span className={`tabular-nums ${lp === null ? 'text-slate-400' : lp >= LEVEL_PASS ? 'text-emerald-600' : 'text-amber-600'}`}>{lp === null ? 'Chưa làm' : `${lp}%`}</span>
                  </Link>
                </li>
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
