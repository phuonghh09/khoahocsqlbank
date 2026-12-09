import { useState, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { Badge, Callout, PageHeader } from '@/components/ui/primitives'
import { RichText } from '@/components/ui/RichText'
import { ScrollLink } from '@/components/ui/ScrollLink'
import { SqlCode, highlightSql } from '@/components/ui/SqlCode'
import { useSettings } from '@/features/progress/settings'
import { DbmsSwitch } from '@/features/workplace/DbmsSwitch'
import { CHECKLIST, DBMS_LABEL, PITFALLS, PRACTICES, SYNTAX_GROUPS, WORK_EXAMPLES, type Dbms, type DbmsFilter } from '@/data/workplace'

const SECTIONS = [
  ['doi-chieu', 'Bảng đối chiếu cú pháp'],
  ['vi-du', 'Ví dụ trọn vẹn'],
  ['bay', 'Bẫy làm sai số liệu'],
  ['thuc-te', 'Làm việc trên hệ thống thật'],
  ['checklist', 'Checklist trước khi chạy'],
] as const

const shown = (f: DbmsFilter): Dbms[] => (f === 'both' ? ['oracle', 'sqlserver'] : [f])

function Section({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h2>
        {intro && <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{intro}</p>}
      </div>
      {children}
    </section>
  )
}

function Code({ sql }: { sql: string }) {
  return <code className="whitespace-pre-wrap break-words font-mono text-[0.8rem] leading-5 text-slate-800 dark:text-slate-200">{highlightSql(sql)}</code>
}

export default function WorkplacePage() {
  const dbms = useSettings((s) => s.dbms)
  const cols = shown(dbms)
  const [checked, setChecked] = useState<boolean[]>(() => CHECKLIST.map(() => false))
  const pitfalls = PITFALLS.filter((p) => !p.dbms || p.dbms.some((d) => cols.includes(d)))

  return (
    <div className="space-y-10">
      <div>
        <PageHeader
          eyebrow="Áp dụng vào công việc"
          title="Từ SQLite sang Oracle và SQL Server"
          description="Khóa học thực hành trên SQLite. Trang này đối chiếu những gì đã học với Oracle và SQL Server, những hệ quản trị thường gặp ở ngân hàng, kèm các lưu ý khi làm việc trên dữ liệu thật."
          actions={<DbmsSwitch />}
        />
        <Callout tone="warning" title="Chỉ để tra cứu">
          Cú pháp Oracle và SQL Server trên trang này **không chạy được trong app** (app chỉ có SQLite). Hãy chạy thử trên hệ thống của đơn vị và đối chiếu với quy định nội bộ trước khi dùng cho báo cáo thật. Chưa biết đơn vị dùng hệ nào thì hỏi IT hoặc trưởng nhóm.
        </Callout>
        <nav aria-label="Mục lục trang" className="mt-4 flex flex-wrap gap-2 text-sm">
          {SECTIONS.map(([id, label]) => (
            <ScrollLink key={id} to={id} className="rounded-full border border-slate-300 px-3 py-1 text-slate-600 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:text-slate-300 dark:hover:text-brand-300">
              {label}
            </ScrollLink>
          ))}
        </nav>
      </div>

      <Section id="doi-chieu" title="Bảng đối chiếu cú pháp" intro="Phần tư duy truy vấn (SELECT, JOIN, GROUP BY, CTE, window function) giống nhau. Khác biệt chủ yếu nằm ở hàm ngày giờ, cách lấy N dòng và xử lý NULL.">
        {SYNTAX_GROUPS.map((g) => (
          <div key={g.id} className="space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">{g.title}</h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="w-64 px-3 py-2">Việc cần làm</th>
                    <th scope="col" className="px-3 py-2">SQLite (khóa học)</th>
                    {cols.map((c) => (
                      <th key={c} scope="col" className="px-3 py-2">{DBMS_LABEL[c]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
                  {g.rows.map((r) => (
                    <tr key={r.task} className="align-top">
                      <th scope="row" className="px-3 py-2.5 font-medium text-slate-800 dark:text-slate-100">
                        {r.task}
                        {r.note && (
                          <div className="mt-1 text-xs font-normal leading-5 text-slate-500 dark:text-slate-400">
                            <RichText text={r.note} />
                          </div>
                        )}
                      </th>
                      <td className="px-3 py-2.5">
                        <Code sql={r.sqlite} />
                      </td>
                      {cols.map((c) => (
                        <td key={c} className="px-3 py-2.5">
                          <Code sql={r[c]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </Section>

      <Section id="vi-du" title="Ví dụ trọn vẹn" intro="Cùng một yêu cầu nghiệp vụ viết cho từng hệ. Bản SQLite mở được trong Playground để chạy trên BANK_DEMO; tên bảng thật ở đơn vị sẽ khác.">
        {WORK_EXAMPLES.map((ex) => (
          <article key={ex.id} className="card space-y-3 p-4 sm:p-5">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">{ex.title}</h3>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{ex.context}</p>
            </div>
            <SqlCode sql={ex.sqlite} caption="SQLite (khóa học), chạy được trong Playground" />
            <div className={`grid gap-3 ${cols.length > 1 ? 'xl:grid-cols-2' : ''}`}>
              {cols.map((c) => (
                <SqlCode key={c} sql={ex[c]} caption={`${DBMS_LABEL[c]}, chỉ để tham khảo`} showPlayground={false} />
              ))}
            </div>
            <div className="text-sm">
              <div className="mb-1 font-medium text-slate-800 dark:text-slate-100">Những chỗ đã đổi</div>
              <ul className="list-disc space-y-1 pl-5 leading-6 text-slate-600 dark:text-slate-300">
                {ex.changes.map((c, i) => (
                  <li key={i}>
                    <RichText text={c} />
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </Section>

      <Section id="bay" title="Bẫy làm sai số liệu" intro="Câu lệnh vẫn chạy, không báo lỗi, nhưng số liệu ra sai. Đây là những chỗ dễ sai nhất khi chuyển từ bài học sang hệ thống thật.">
        <div className="grid gap-3 md:grid-cols-2">
          {pitfalls.map((p) => (
            <div key={p.title} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-900 dark:text-white">{p.title}</h3>
                <div className="flex shrink-0 gap-1">
                  {(p.dbms ?? []).map((d) => (
                    <Badge key={d}>{DBMS_LABEL[d]}</Badge>
                  ))}
                  {!p.dbms && <Badge>Chung</Badge>}
                </div>
              </div>
              <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                <RichText text={p.body} />
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="thuc-te" title="Làm việc trên hệ thống thật" intro="Những khác biệt về quy trình, không nằm ở cú pháp.">
        <div className="grid gap-3 md:grid-cols-2">
          {PRACTICES.map((t) => (
            <div key={t.title} className="card p-4">
              <h3 className="font-semibold text-slate-900 dark:text-white">{t.title}</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {t.points.map((pt, i) => (
                  <li key={i}>
                    <RichText text={pt} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="checklist" title="Checklist trước khi chạy câu lệnh trên hệ thống thật" intro="Đánh dấu để tự rà soát. Danh sách không được lưu lại, mỗi lần mở trang sẽ bắt đầu lại từ đầu.">
        <div className="card space-y-3 p-4 sm:p-5">
          {CHECKLIST.map((item, i) => (
            <label key={i} className="flex items-start gap-3 text-sm leading-6">
              <input type="checkbox" className="mt-1.5 accent-brand-600" checked={checked[i]} onChange={(e) => setChecked((prev) => prev.map((v, j) => (j === i ? e.target.checked : v)))} />
              <span className={checked[i] ? 'text-slate-400 line-through' : ''}>
                <RichText text={item} />
              </span>
            </label>
          ))}
          <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-sm dark:border-slate-800">
            <span className="text-slate-500" aria-live="polite">
              {checked.filter(Boolean).length}/{CHECKLIST.length} mục đã kiểm tra
            </span>
            <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => setChecked(CHECKLIST.map(() => false))}>
              <RotateCcw className="size-3.5" /> Bỏ chọn tất cả
            </button>
          </div>
        </div>
      </Section>
    </div>
  )
}
