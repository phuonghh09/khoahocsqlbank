import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, BookOpen, CheckCircle2, ClipboardCheck, Database, PenSquare, Target } from 'lucide-react'
import { CHAPTERS, COURSE_STATS, LEVELS, chapterById, formatDuration } from '@/data/outline'
import { EXERCISES_PER_CHAPTER } from '@/data/constants'
import { useProgress } from '@/features/progress/store'
import { computeScore, levelProgress, nextChapterId, overallProgress } from '@/features/progress/scoring'
import { ProgressBar, StatCard } from '@/components/ui/primitives'
import { LEVEL_COLOR } from '@/features/curriculum/levelColors'

export default function DashboardPage() {
  const { learnerName, setLearnerName, chapters, quizzes, exercises, lastChapterId, activity } = useProgress()
  const [name, setName] = useState('')
  const overall = overallProgress(chapters)
  const score = computeScore(quizzes, exercises)
  const nextId = nextChapterId(chapters, lastChapterId)
  const next = nextId ? chapterById(nextId) : undefined
  const nextLevel = next ? LEVELS.find((l) => l.id === next.levelId) : undefined
  const quizDone = CHAPTERS.filter((c) => quizzes[c.id])
  const quizAvg = quizDone.length ? Math.round((quizDone.reduce((s, c) => s + quizzes[c.id].best / quizzes[c.id].total, 0) / quizDone.length) * 100) : 0
  const passedEx = Object.values(exercises).filter((e) => e.status === 'passed').length
  const hour = new Date().getHours()
  const greet = hour < 11 ? 'Chào buổi sáng' : hour < 14 ? 'Chào buổi trưa' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="card relative overflow-hidden">
        <div className="bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 px-6 py-8 text-white sm:px-8">
          <div className="max-w-2xl">
            <div className="text-sm font-medium text-gold-400">{greet}{learnerName ? `, ${learnerName}` : ''} 👋</div>
            <h1 className="mt-2 text-balance text-2xl font-bold leading-tight sm:text-3xl">Làm chủ SQL để khai thác dữ liệu ngân hàng chủ động và chính xác</h1>
            <p className="mt-2 text-brand-100">{COURSE_STATS.levels} cấp độ · {COURSE_STATS.chapters} chương · khoảng {COURSE_STATS.hours} giờ học, dành cho người mới bắt đầu, thực hành trực tiếp trên database giả lập BANK_DEMO ngay trong trình duyệt.</p>
            {!learnerName && (
              <form
                className="mt-5 flex max-w-md gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (name.trim()) setLearnerName(name.trim())
                }}
              >
                <label htmlFor="learner-name" className="sr-only">
                  Tên của bạn
                </label>
                <input id="learner-name" className="input border-white/20 bg-white/10 text-white placeholder:text-brand-200" placeholder="Bạn tên là gì?" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
                <button className="btn bg-gold-400 text-brand-950 hover:bg-gold-500" type="submit">
                  Lưu
                </button>
              </form>
            )}
          </div>
          <div className="mt-6 max-w-xl">
            <div className="mb-1.5 flex justify-between text-sm text-brand-100">
              <span>Tiến độ khóa học</span>
              <span className="tabular-nums">{Math.round(overall.ratio * 100)}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-gold-400 transition-all" style={{ width: `${overall.ratio * 100}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* Tiếp tục học */}
      {next && nextLevel && (
        <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className={`grid size-12 shrink-0 place-items-center rounded-xl text-lg font-bold ${LEVEL_COLOR[nextLevel.color].soft}`}>{String(next.number).padStart(2, '0')}</div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {chapters[next.id]?.status === 'in-progress' ? 'Tiếp tục học' : 'Bài tiếp theo'} · Level {nextLevel.number} – {nextLevel.title}
              </div>
              <div className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-white">{next.title}</div>
              <div className="text-sm text-slate-500">
                {next.summary} · {formatDuration(next.durationMin)}
              </div>
            </div>
          </div>
          <Link to={`/lessons/${next.id}`} className="btn-primary shrink-0">
            {chapters[next.id]?.status === 'in-progress' ? 'Học tiếp' : 'Bắt đầu'} <ArrowRight className="size-4" />
          </Link>
        </section>
      )}
      {!next && (
        <section className="card flex items-center gap-4 p-5">
          <Award className="size-10 text-gold-500" />
          <div>
            <div className="font-semibold">Bạn đã hoàn thành toàn bộ {COURSE_STATS.chapters} chương!</div>
            <div className="text-sm text-slate-500">
              Hãy làm <Link to="/quiz/final-exam" className="text-brand-600 underline">bài đánh giá cuối khóa</Link>.
            </div>
          </div>
        </section>
      )}

      {/* Thống kê */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Thống kê học tập">
        <StatCard icon={<CheckCircle2 className="size-5" />} label="Chương hoàn thành" value={`${overall.done}/${overall.total}`} sub={`${Object.values(chapters).filter((c) => c.status === 'in-progress').length} chương đang học`} />
        <StatCard icon={<ClipboardCheck className="size-5" />} label="Điểm quiz TB" value={`${quizAvg}%`} sub={`${quizDone.length} bài kiểm tra nhanh đã làm`} />
        <StatCard icon={<PenSquare className="size-5" />} label="Bài tập đạt" value={passedEx} sub={`trên tổng số ${COURSE_STATS.chapters * EXERCISES_PER_CHAPTER} bài tập chương`} />
        <StatCard icon={<Target className="size-5" />} label="Điểm tổng hợp" value={score.total} sub="theo trọng số khóa học (thang 100)" />
      </section>

      {/* Cấp độ */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Lộ trình {COURSE_STATS.levels} cấp độ</h2>
          <Link to="/curriculum" className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
            Xem giáo trình
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {LEVELS.map((l) => {
            const p = levelProgress(chapters, l.id)
            const c = LEVEL_COLOR[l.color]
            return (
              <Link key={l.id} to={`/curriculum#${l.id}`} className="card group p-5 transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <span className={`rounded-lg px-2 py-1 text-xs font-bold ${c.soft}`}>LEVEL {String(l.number).padStart(2, '0')}</span>
                  <span className="text-xs text-slate-500">{l.durationHours} giờ</span>
                </div>
                <div className="mt-3 font-semibold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">{l.title}</div>
                <div className="text-sm text-slate-500">{l.subtitle}</div>
                <div className="mt-4 flex items-center gap-2">
                  <ProgressBar value={p.ratio} label={`Tiến độ ${l.title}`} />
                  <span className="shrink-0 text-xs tabular-nums text-slate-500">
                    {p.done}/{p.total}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Hoạt động gần đây */}
        <section className="card min-w-0 p-5 lg:col-span-2">
          <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">Hoạt động gần đây</h2>
          {activity.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có hoạt động nào. Hãy bắt đầu với Chương 1 nhé!</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {activity.slice(0, 6).map((a, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0 truncate">{a.label}</span>
                  <time className="shrink-0 text-xs text-slate-500" dateTime={a.at}>
                    {new Date(a.at).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Lối tắt */}
        <section className="space-y-3">
          {[
            { to: '/playground', Icon: Database, t: 'SQL Playground', d: 'Viết và chạy SQL trên BANK_DEMO' },
            { to: '/exercises', Icon: PenSquare, t: 'Bài tập', d: `${COURSE_STATS.chapters * EXERCISES_PER_CHAPTER} bài tập chấm tự động` },
            { to: '/quiz', Icon: ClipboardCheck, t: 'Kiểm tra', d: 'Quiz chương, cấp độ và cuối khóa' },
            { to: '/glossary', Icon: BookOpen, t: 'Thuật ngữ', d: 'Từ điển SQL & ngân hàng' },
          ].map(({ to, Icon, t, d }) => (
            <Link key={to} to={to} className="card flex items-center gap-3 p-4 hover:border-brand-300">
              <Icon className="size-5 text-brand-600 dark:text-brand-300" />
              <div className="min-w-0 flex-1">
                <div className="font-medium text-slate-900 dark:text-white">{t}</div>
                <div className="truncate text-xs text-slate-500">{d}</div>
              </div>
              <ArrowRight className="size-4 text-slate-400" />
            </Link>
          ))}
        </section>
      </div>
    </div>
  )
}
