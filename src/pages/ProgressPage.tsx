import { Link } from 'react-router-dom'
import { History } from 'lucide-react'
import { CHAPTERS, LEVELS, chaptersOfLevel } from '@/data/outline'
import { EXERCISES_PER_CHAPTER } from '@/data/constants'
import { useProgress } from '@/features/progress/store'
import { WEIGHTS, chapterStatus, computeScore, levelProgress, overallProgress } from '@/features/progress/scoring'
import { PageHeader, ProgressBar, StatusBadge } from '@/components/ui/primitives'
import { LEVEL_COLOR } from '@/features/curriculum/levelColors'

const pct = (v: number) => `${Math.round(v * 100)}%`

export default function ProgressPage() {
  const { chapters, quizzes, exercises, activity } = useProgress()
  const score = computeScore(quizzes, exercises)
  const overall = overallProgress(chapters)
  const parts = [
    { label: 'Quiz theo chương', weight: WEIGHTS.quiz, value: score.quiz, note: `Điểm cao nhất của ${CHAPTERS.length} bài kiểm tra nhanh` },
    { label: 'Bài tập theo chương', weight: WEIGHTS.exercises, value: score.exercises, note: 'Bài tập Level 01–03 và Level 05' },
    { label: 'Thực hành nghiệp vụ ngân hàng', weight: WEIGHTS.banking, value: score.banking, note: 'Bài tập Level 04' },
  ]

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Tiến độ" title="Kết quả học tập của bạn" description="Tiến độ và điểm số được lưu trên trình duyệt của thiết bị này." />

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Điểm tổng hợp</div>
          <div className="mt-1 text-4xl font-bold text-slate-900 tabular-nums dark:text-white">
            {score.total}
            <span className="text-lg font-medium text-slate-400">/100</span>
          </div>
          <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Hoàn thành chương</div>
          <div className="mt-1 flex items-center gap-2">
            <ProgressBar value={overall.ratio} />
            <span className="text-sm tabular-nums">
              {overall.done}/{overall.total}
            </span>
          </div>
        </div>
        <div className="card p-5 lg:col-span-2">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Cơ cấu điểm theo tỷ trọng</div>
          <ul className="space-y-3">
            {parts.map((p) => (
              <li key={p.label}>
                <div className="flex justify-between text-sm">
                  <span>
                    <span className="font-medium">{p.label}</span> <span className="text-slate-500">· {pct(p.weight)} · {p.note}</span>
                  </span>
                  <span className="tabular-nums">{pct(p.value)}</span>
                </div>
                <ProgressBar value={p.value} className="mt-1" tone="emerald" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Theo cấp độ và chương</h2>
        {LEVELS.map((l) => {
          const lp = levelProgress(chapters, l.id)
          const test = quizzes[`level-${l.id}`]
          return (
            <div key={l.id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
                <span className={`rounded-lg px-2 py-1 text-xs font-bold ${LEVEL_COLOR[l.color].soft}`}>L{String(l.number).padStart(2, '0')}</span>
                <span className="flex-1 font-semibold">{l.title}</span>
                <span className="text-sm text-slate-500">
                  {lp.done}/{lp.total} chương · Kiểm tra cấp độ: {test ? `${test.best}/${test.total}` : '—'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs text-slate-500 dark:bg-slate-900">
                    <tr>
                      <th scope="col" className="px-4 py-2 font-medium">Chương</th>
                      <th scope="col" className="px-4 py-2 font-medium">Trạng thái</th>
                      <th scope="col" className="px-4 py-2 text-right font-medium">Bài tập đạt</th>
                      <th scope="col" className="px-4 py-2 text-right font-medium">Quiz (cao nhất)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {chaptersOfLevel(l.id).map((ch) => {
                      const passed = Object.entries(exercises).filter(([id, r]) => id.startsWith(`${ch.id}-`) && r.status === 'passed').length
                      const q = quizzes[ch.id]
                      return (
                        <tr key={ch.id}>
                          <td className="px-4 py-2">
                            <Link to={`/lessons/${ch.id}`} className="hover:text-brand-700 hover:underline dark:hover:text-brand-300">
                              {ch.number}. {ch.title}
                            </Link>
                          </td>
                          <td className="px-4 py-2">
                            <StatusBadge status={chapterStatus(chapters, ch.id)} />
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums">
                            {passed}/{EXERCISES_PER_CHAPTER}
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums">{q ? `${q.best}/${q.total}` : '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )
        })}
      </section>

      <section className="card p-5">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <History className="size-5" /> Lịch sử học tập
        </h2>
        {activity.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có hoạt động nào.</p>
        ) : (
          <ol className="relative space-y-3 border-l border-slate-200 pl-5 dark:border-slate-800">
            {activity.slice(0, 40).map((a, i) => (
              <li key={i} className="text-sm">
                <span className="absolute -left-1.5 mt-1.5 size-3 rounded-full border-2 border-white bg-brand-500 dark:border-slate-950" />
                <div>{a.label}</div>
                <time className="text-xs text-slate-500" dateTime={a.at}>
                  {new Date(a.at).toLocaleString('vi-VN')}
                </time>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
