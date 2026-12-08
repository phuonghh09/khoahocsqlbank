import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, ClipboardCheck, Clock, GraduationCap } from 'lucide-react'
import { COURSE_STATS, LEVELS, chaptersOfLevel, formatDuration } from '@/data/outline'
import { useProgress } from '@/features/progress/store'
import { chapterStatus, levelProgress } from '@/features/progress/scoring'
import { PageHeader, ProgressBar, StatusBadge } from '@/components/ui/primitives'
import { LEVEL_COLOR } from '@/features/curriculum/levelColors'
import { FINAL_EXAM_SIZE } from '@/features/quiz/compose'

export default function CurriculumPage() {
  const { chapters, quizzes } = useProgress()
  const { hash } = useLocation()
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(LEVELS.map((l, i) => [l.id, i === 0])))

  useEffect(() => {
    const id = hash.slice(1)
    if (id && LEVELS.some((l) => l.id === id)) {
      setOpen((o) => ({ ...o, [id]: true }))
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    }
  }, [hash])

  const allOpen = LEVELS.every((l) => open[l.id])

  return (
    <div>
      <PageHeader
        eyebrow="Giáo trình"
        title="Lộ trình SQL bài bản cho nghiệp vụ ngân hàng"
        description={`${COURSE_STATS.levels} cấp độ, ${COURSE_STATS.chapters} chương, khoảng ${COURSE_STATS.hours} giờ học, dành cho người mới bắt đầu. Học theo thứ tự được khuyến nghị, nhưng bạn có thể mở bất kỳ chương nào.`}
        actions={
          <button type="button" className="btn-secondary" onClick={() => setOpen(Object.fromEntries(LEVELS.map((l) => [l.id, !allOpen])))}>
            {allOpen ? 'Thu gọn tất cả' : 'Mở tất cả'}
          </button>
        }
      />
      <div className="space-y-4">
        {LEVELS.map((l) => {
          const p = levelProgress(chapters, l.id)
          const c = LEVEL_COLOR[l.color]
          const isOpen = open[l.id]
          const test = quizzes[`level-${l.id}`]
          return (
            <section key={l.id} id={l.id} className="card scroll-mt-24 overflow-hidden">
              <h2>
                <button
                  type="button"
                  className="flex w-full items-center gap-4 p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  aria-expanded={isOpen}
                  aria-controls={`${l.id}-panel`}
                  onClick={() => setOpen((o) => ({ ...o, [l.id]: !o[l.id] }))}
                >
                  <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${c.soft}`}>L{String(l.number).padStart(2, '0')}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-900 dark:text-white">
                      Level {String(l.number).padStart(2, '0')} — {l.title}
                    </span>
                    <span className="block text-sm text-slate-500">{l.goal}</span>
                    <span className="mt-2 flex max-w-sm items-center gap-2">
                      <ProgressBar value={p.ratio} label={`Tiến độ ${l.title}`} />
                      <span className="shrink-0 text-xs tabular-nums text-slate-500">
                        {p.done}/{p.total}
                      </span>
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-sm text-slate-500 sm:block">{l.durationHours} giờ</span>
                  <ChevronDown className={`size-5 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                </button>
              </h2>
              {isOpen && (
                <div id={`${l.id}-panel`} className="border-t border-slate-200 dark:border-slate-800">
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {chaptersOfLevel(l.id).map((ch) => (
                      <li key={ch.id}>
                        <Link to={`/lessons/${ch.id}`} className="flex flex-col gap-2 px-5 py-3.5 hover:bg-brand-50/50 sm:flex-row sm:items-center dark:hover:bg-slate-800/50">
                          <span className="w-20 shrink-0 font-mono text-xs font-semibold text-slate-400">CHƯƠNG {String(ch.number).padStart(2, '0')}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium text-slate-900 dark:text-white">{ch.title}</span>
                            <span className="block text-sm text-slate-500">{ch.summary}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-3">
                            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                              <Clock className="size-3.5" /> {formatDuration(ch.durationMin)}
                            </span>
                            <StatusBadge status={chapterStatus(chapters, ch.id)} />
                          </span>
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link to={`/quiz/level-${l.id}`} className="flex items-center gap-3 bg-slate-50 px-5 py-3.5 hover:bg-brand-50 dark:bg-slate-900/60 dark:hover:bg-slate-800">
                        <ClipboardCheck className="size-5 text-brand-600 dark:text-brand-300" />
                        <span className="flex-1 font-medium">Bài kiểm tra tổng hợp Level {String(l.number).padStart(2, '0')}</span>
                        <span className="text-sm text-slate-500">{test ? `Cao nhất ${test.best}/${test.total}` : 'Chưa làm'}</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              )}
            </section>
          )
        })}
        <section className="card overflow-hidden">
          <Link to="/quiz/final-exam" className="flex items-center gap-3 bg-white p-5 hover:bg-brand-50 dark:bg-slate-900 dark:hover:bg-slate-800">
            <GraduationCap className="size-6 text-gold-500" />
            <div>
              <div className="font-semibold">Bài đánh giá cuối khóa</div>
              <div className="text-sm text-slate-500">{quizzes['final-exam'] ? `Điểm cao nhất ${quizzes['final-exam'].best}/${quizzes['final-exam'].total}` : `${FINAL_EXAM_SIZE} câu hỏi tổng hợp ${COURSE_STATS.levels} cấp độ`}</div>
            </div>
          </Link>
        </section>
      </div>
    </div>
  )
}
