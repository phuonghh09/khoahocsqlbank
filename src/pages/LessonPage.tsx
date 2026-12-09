import { useEffect, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, Clock, Database, Undo2 } from 'lucide-react'
import { adjacentChapters, chapterById, formatDuration, levelById } from '@/data/outline'
import { useLesson } from '@/hooks/useLesson'
import { useProgress } from '@/features/progress/store'
import { chapterStatus } from '@/features/progress/scoring'
import { RichText } from '@/components/ui/RichText'
import { SqlCode } from '@/components/ui/SqlCode'
import { Callout, DifficultyBadge, EmptyState, Loading, StatusBadge } from '@/components/ui/primitives'
import { ContentBlocks } from '@/features/lessons/ContentBlocks'
import { RunnableSql } from '@/features/lessons/RunnableSql'
import { ResultTable } from '@/components/ui/ResultTable'
import { ExerciseRunner } from '@/features/exercises/ExerciseRunner'
import { QuizRunner } from '@/features/quiz/QuizRunner'
import { useDbStatus } from '@/hooks/useDbStatus'
import { useScrollSpy } from '@/hooks/useScrollSpy'
import { ScrollLink } from '@/components/ui/ScrollLink'

const SECTIONS = [
  ['muc-tieu', '1. Mục tiêu bài học'],
  ['tinh-huong', '2. Tình huống mở đầu'],
  ['khai-niem', '3. Giải thích khái niệm'],
  ['cu-phap', '4. Cú pháp SQL'],
  ['vi-du', '5–6. Ví dụ & kết quả mong đợi'],
  ['thuc-hanh', '7. Thực hành có hướng dẫn'],
  ['bai-tap', '8. Bài tập tự luyện'],
  ['dap-an', '9. Đáp án và giải thích'],
  ['loi-thuong-gap', '10. Lỗi thường gặp'],
  ['kiem-tra', '11. Kiểm tra nhanh'],
  ['tom-tat', '12. Tóm tắt và thuật ngữ'],
] as const
const SECTION_IDS = SECTIONS.map(([id]) => id)

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-2 text-xl font-bold text-slate-900 dark:border-slate-800 dark:text-white">{title}</h2>
      {children}
    </section>
  )
}

export default function LessonPage() {
  const { chapterId = '' } = useParams()
  const meta = chapterById(chapterId)
  const level = meta ? levelById(meta.levelId) : undefined
  const state = useLesson(meta ? chapterId : undefined)
  const { prev, next } = adjacentChapters(chapterId)
  const { chapters, exercises, quizzes, openChapter, completeChapter, reopenChapter, recordExercise, recordQuiz } = useProgress()
  const status = chapterStatus(chapters, chapterId)
  const dbState = useDbStatus(true)
  const activeSection = useScrollSpy(SECTION_IDS, 120, state.status === 'ready')

  useEffect(() => {
    if (meta && state.status === 'ready' && state.data) openChapter(meta.id, `Chương ${meta.number}. ${meta.title}`)
  }, [meta, state, openChapter])

  if (!meta) return <EmptyState title="Không tìm thấy chương này">Hãy quay lại <Link className="text-brand-600 underline" to="/curriculum">Giáo trình</Link>.</EmptyState>
  if (state.status === 'loading') return <Loading label="Đang tải bài học…" />
  if (state.status === 'error' || !state.data) return <EmptyState title="Không tải được nội dung bài học">{state.status === 'error' ? state.error : 'Chương chưa có nội dung.'}</EmptyState>

  const lesson = state.data
  const label = `Chương ${meta.number}. ${meta.title}`

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_16rem]">
      <article className="min-w-0 space-y-10">
        {/* Header */}
        <header className="card overflow-hidden">
          <div className="bg-gradient-to-br from-brand-700 to-brand-900 px-5 py-6 text-white sm:px-7">
            <Link to="/curriculum" className="inline-flex items-center gap-1 text-xs font-medium text-brand-100 hover:text-white">
              <ArrowLeft className="size-3.5" /> Level {level?.number.toString().padStart(2, '0')} · {level?.title}
            </Link>
            <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">{label}</h1>
            <p className="mt-2 max-w-3xl text-brand-100">{meta.summary}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" /> {formatDuration(meta.durationMin)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpenCheck className="size-4" /> {lesson.exercises.length} bài tập · {lesson.quiz.length} câu kiểm tra
              </span>
              <StatusBadge status={status} />
            </div>
          </div>
          {meta.hasSqlPractice && dbState.status !== 'ready' && (
            <div className="flex items-center gap-2 border-t border-slate-200 px-5 py-2 text-xs text-slate-500 dark:border-slate-800">
              <Database className="size-3.5" />
              {dbState.status === 'error' ? `Không khởi tạo được SQLite: ${dbState.error}` : 'Đang khởi tạo database BANK_DEMO trong trình duyệt…'}
            </div>
          )}
        </header>

        <Section id="muc-tieu" title="1. Mục tiêu bài học">
          <p className="prose-lesson mb-3">Sau bài này, bạn có thể:</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {lesson.objectives.map((o, i) => (
              <li key={i} className="flex gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                <RichText text={o} />
              </li>
            ))}
          </ul>
        </Section>

        <Section id="tinh-huong" title="2. Tình huống mở đầu">
          <div className="prose-lesson space-y-3 rounded-2xl border-l-4 border-gold-500 bg-amber-50/60 p-5 dark:bg-amber-950/20">
            {lesson.scenario.map((p, i) => (
              <p key={i}>
                <RichText text={p} />
              </p>
            ))}
          </div>
        </Section>

        <Section id="khai-niem" title="3. Giải thích khái niệm">
          <ContentBlocks blocks={lesson.concepts} />
        </Section>

        <Section id="cu-phap" title="4. Cú pháp SQL">
          <div className="space-y-4">
            <SqlCode sql={lesson.syntax.code} caption="Cú pháp tổng quát" showPlayground={false} />
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-100 text-left dark:bg-slate-800">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-semibold">Thành phần</th>
                    <th scope="col" className="px-3 py-2 font-semibold">Ý nghĩa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
                  {lesson.syntax.parts.map((p, i) => (
                    <tr key={i}>
                      <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-xs font-semibold text-brand-800 dark:text-brand-200">{p.token}</td>
                      <td className="px-3 py-2 leading-6">
                        <RichText text={p.explain} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {lesson.syntax.note && <Callout tone="info">{lesson.syntax.note}</Callout>}
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-1 font-semibold text-slate-900 dark:text-white">SQLite và các hệ quản trị khác</div>
              <p>
                <RichText text={lesson.dialect.sqlite} />
              </p>
              {lesson.dialect.others && (
                <ul className="mt-2 space-y-1">
                  {lesson.dialect.others.map((o, i) => (
                    <li key={i}>
                      <span className="font-medium">{o.dbms}:</span> <RichText text={o.note} />
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/workplace" className="mt-2 inline-block text-sm font-medium text-brand-700 underline-offset-2 hover:underline dark:text-brand-300">
                Xem bảng đối chiếu đầy đủ với Oracle và SQL Server →
              </Link>
            </div>
          </div>
        </Section>

        <Section id="vi-du" title="5–6. Ví dụ thực tế & kết quả mong đợi">
          <p className="prose-lesson mb-4 text-sm text-slate-500">
            Mỗi ví dụ được chạy trực tiếp trên database BANK_DEMO (bản sao sạch) để hiển thị kết quả mong đợi. Bạn có thể bấm “Chạy thử” lại hoặc mở trong Playground để chỉnh sửa.
          </p>
          <div className="space-y-6">
            {lesson.examples.map((ex, i) => (
              <div key={i} className="card space-y-3 p-4 sm:p-5">
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  Ví dụ {i + 1}: {ex.title}
                </h3>
                <p className="prose-lesson text-sm">
                  <RichText text={ex.description} />
                </p>
                {ex.staticResult ? (
                  <>
                    <SqlCode sql={ex.sql} caption={ex.mutates ? 'Câu lệnh (minh họa)' : 'SQL'} />
                    <ResultTable result={{ columns: ex.staticResult.headers, values: ex.staticResult.rows }} caption="Kết quả minh họa (cú pháp này không chạy trên SQLite)" />
                  </>
                ) : (
                  <RunnableSql sql={ex.sql} autoRun caption={ex.mutates ? 'Câu lệnh thay đổi dữ liệu – chạy trên bản sao, không ảnh hưởng dữ liệu gốc' : 'SQL'} />
                )}
                <div className="rounded-lg bg-brand-50/70 px-4 py-3 text-sm leading-6 text-brand-950 dark:bg-brand-950/40 dark:text-brand-50">
                  <span className="font-semibold">Cách đọc kết quả: </span>
                  <RichText text={ex.explanation} />
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="thuc-hanh" title="7. Thực hành có hướng dẫn">
          <p className="prose-lesson mb-4">
            <RichText text={lesson.guided.intro} />
          </p>
          <ol className="space-y-5">
            {lesson.guided.steps.map((s, i) => (
              <li key={i} className="relative pl-10">
                <span className="absolute left-0 top-0 grid size-7 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
                <div className="prose-lesson mb-2 font-medium text-slate-900 dark:text-white">
                  <RichText text={s.instruction} />
                </div>
                {s.sql && <RunnableSql sql={s.sql} caption={`Bước ${i + 1}`} />}
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  <RichText text={s.explain} />
                </p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="bai-tap" title="8. Bài tập tự luyện">
          <div className="space-y-6">
            {lesson.exercises.map((ex, i) => (
              <div key={ex.id} id={ex.id} className="card scroll-mt-24 space-y-3 p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Bài {i + 1}: {ex.title}
                  </h3>
                  <DifficultyBadge level={ex.difficulty} />
                </div>
                <p className="prose-lesson">
                  <RichText text={ex.prompt} />
                </p>
                <ExerciseRunner task={ex} status={exercises[ex.id]?.status} initialSql={exercises[ex.id]?.lastSql} onRecord={(s, sql) => recordExercise(ex.id, s, ex.title, sql)} />
              </div>
            ))}
          </div>
        </Section>

        <Section id="dap-an" title="9. Đáp án và giải thích">
          <Callout tone="tip">Hãy tự làm bài tập trước khi mở đáp án. Mở đáp án sẽ được ghi nhận là “đã xem lời giải”, chưa tính là đạt cho tới khi bạn tự chạy đúng.</Callout>
          <div className="mt-4 space-y-3">
            {lesson.exercises.map((ex, i) => (
              <details
                key={ex.id}
                className="group rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                onToggle={(e) => {
                  if ((e.target as HTMLDetailsElement).open && exercises[ex.id]?.status !== 'passed') recordExercise(ex.id, 'viewed-solution', ex.title)
                }}
              >
                <summary className="cursor-pointer font-medium text-slate-800 dark:text-slate-100">
                  Đáp án bài {i + 1}: {ex.title}
                </summary>
                <div className="mt-3 space-y-3">
                  {ex.check.mode === 'self' && !/^\s*(SELECT|WITH|CREATE|INSERT|UPDATE|DELETE|BEGIN|GRANT|REVOKE|ALTER|DROP|EXPLAIN|--)/i.test(ex.solution) ? (
                    <p className="whitespace-pre-line text-sm leading-6">{ex.solution}</p>
                  ) : (
                    <SqlCode sql={ex.solution} caption="Lời giải" />
                  )}
                  <p className="text-sm leading-6">
                    <span className="font-semibold">Vì sao đúng: </span>
                    <RichText text={ex.explanation} />
                  </p>
                </div>
              </details>
            ))}
          </div>
        </Section>

        <Section id="loi-thuong-gap" title="10. Lỗi thường gặp">
          <div className="space-y-4">
            {lesson.mistakes.map((m, i) => (
              <div key={i} className="card p-4 sm:p-5">
                <h3 className="font-semibold text-slate-900 dark:text-white">⚠️ {m.title}</h3>
                {(m.wrong || m.right) && (
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {m.wrong && (
                      <div>
                        <div className="mb-1 text-xs font-semibold uppercase text-rose-600">Chưa đúng</div>
                        <SqlCode sql={m.wrong} caption="Sai" showPlayground={false} compact />
                      </div>
                    )}
                    {m.right && (
                      <div>
                        <div className="mb-1 text-xs font-semibold uppercase text-emerald-600">Đúng</div>
                        <SqlCode sql={m.right} caption="Đúng" compact />
                      </div>
                    )}
                  </div>
                )}
                <p className="mt-3 text-sm leading-6">
                  <RichText text={m.explain} />
                </p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="kiem-tra" title="11. Kiểm tra nhanh">
          <QuizRunner questions={lesson.quiz} best={quizzes[chapterId]} onFinish={(score, total) => recordQuiz(chapterId, score, total, `Kiểm tra nhanh chương ${meta.number}`)} />
        </Section>

        <Section id="tom-tat" title="12. Tóm tắt và thuật ngữ">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-5">
              <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Ý chính cần nhớ</h3>
              <ul className="prose-lesson list-disc space-y-1.5 pl-5 marker:text-brand-500">
                {lesson.summary.map((s, i) => (
                  <li key={i}>
                    <RichText text={s} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Thuật ngữ</h3>
              <dl className="space-y-2.5 text-sm">
                {lesson.terms.map((t, i) => (
                  <div key={i}>
                    <dt className="font-mono text-xs font-semibold text-brand-700 dark:text-brand-300">{t.term}</dt>
                    <dd className="leading-6">
                      <RichText text={t.meaning} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Section>

        {/* Hoàn thành & điều hướng */}
        <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-semibold text-slate-900 dark:text-white">{status === 'completed' ? 'Bạn đã hoàn thành chương này 🎉' : 'Đã học xong chương này?'}</div>
            <div className="text-sm text-slate-500">Tiến độ được lưu trên trình duyệt của bạn.</div>
          </div>
          {status === 'completed' ? (
            <button type="button" className="btn-secondary" onClick={() => reopenChapter(chapterId)}>
              <Undo2 className="size-4" /> Đánh dấu chưa hoàn thành
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => completeChapter(chapterId, label)}>
              <CheckCircle2 className="size-4" /> Đánh dấu hoàn thành
            </button>
          )}
        </div>
        <nav className="grid gap-3 sm:grid-cols-2" aria-label="Điều hướng chương">
          {prev ? (
            <Link to={`/lessons/${prev.id}`} className="card group p-4 hover:border-brand-300">
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <ArrowLeft className="size-3.5" /> Bài trước
              </div>
              <div className="mt-1 font-medium group-hover:text-brand-700 dark:group-hover:text-brand-300">
                Chương {prev.number}. {prev.title}
              </div>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={`/lessons/${next.id}`} className="card group p-4 text-right hover:border-brand-300">
              <div className="flex items-center justify-end gap-1 text-xs text-slate-500">
                Bài sau <ArrowRight className="size-3.5" />
              </div>
              <div className="mt-1 font-medium group-hover:text-brand-700 dark:group-hover:text-brand-300">
                Chương {next.number}. {next.title}
              </div>
            </Link>
          ) : (
            <Link to="/quiz/final-exam" className="card group p-4 text-right hover:border-brand-300">
              <div className="flex items-center justify-end gap-1 text-xs text-slate-500">
                Tiếp theo <ArrowRight className="size-3.5" />
              </div>
              <div className="mt-1 font-medium">Bài đánh giá cuối khóa</div>
            </Link>
          )}
        </nav>
      </article>

      {/* Mục lục */}
      <aside className="hidden xl:block">
        <div className="sticky top-24 space-y-4">
          <nav className="card p-4" aria-label="Mục lục bài học">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Mục lục</div>
            <ul className="space-y-0.5 text-sm">
              {SECTIONS.map(([id, t]) => (
                <li key={id}>
                  <ScrollLink
                    to={id}
                    aria-current={activeSection === id ? 'location' : undefined}
                    className={`block rounded-md border-l-2 px-2 py-1 transition-colors ${
                      activeSection === id
                        ? 'border-brand-600 bg-brand-50 font-semibold text-brand-700 dark:border-brand-400 dark:bg-brand-900/40 dark:text-brand-200'
                        : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    {t}
                  </ScrollLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="card p-4 text-sm">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Tiến độ bài học</div>
            <ul className="space-y-1.5">
              {lesson.exercises.map((ex, i) => (
                <li key={ex.id} className="flex items-center justify-between gap-2">
                  <ScrollLink to={ex.id} className="truncate hover:underline">
                    Bài {i + 1}
                  </ScrollLink>
                  <span className={`text-xs ${exercises[ex.id]?.status === 'passed' ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {exercises[ex.id]?.status === 'passed' ? 'Đạt' : exercises[ex.id] ? 'Đã thử' : 'Chưa làm'}
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-2 border-t border-slate-200 pt-1.5 dark:border-slate-800">
                <ScrollLink to="kiem-tra" className="hover:underline">
                  Kiểm tra nhanh
                </ScrollLink>
                <span className="text-xs text-slate-500">{quizzes[chapterId] ? `${quizzes[chapterId].best}/${quizzes[chapterId].total}` : '—'}</span>
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  )
}
