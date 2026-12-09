import { useState } from 'react'
import { Database, Moon, RotateCcw, Sun, Trash2, Type, UserRound } from 'lucide-react'
import { PageHeader, ConfirmDialog, Callout } from '@/components/ui/primitives'
import { useProgress } from '@/features/progress/store'
import { useSettings, type FontSize } from '@/features/progress/settings'
import { db } from '@/features/playground/dbClient'
import { DEFAULT_DRAFT, usePlaygroundDraft } from '@/features/playground/draft'
import { DbmsSwitch } from '@/features/workplace/DbmsSwitch'

export default function SettingsPage() {
  const { learnerName, setLearnerName, resetAll } = useProgress()
  const { theme, setTheme, fontSize, setFontSize, confirmMutations, setConfirmMutations } = useSettings()
  const [name, setName] = useState(learnerName)
  const [dialog, setDialog] = useState<null | 'progress' | 'db'>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const doReset = async () => {
    if (dialog === 'progress') {
      resetAll()
      usePlaygroundDraft.setState({ draft: DEFAULT_DRAFT, history: [] })
      setName('')
      setMsg('Đã xóa toàn bộ tiến độ học tập trên thiết bị này.')
    } else if (dialog === 'db') {
      try {
        await db.reset()
        setMsg('Database BANK_DEMO trong Playground đã được khôi phục về dữ liệu gốc.')
      } catch (e) {
        setMsg(`Không reset được database: ${String(e)}`)
      }
    }
    setDialog(null)
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader eyebrow="Cài đặt" title="Tùy chọn cá nhân" description="Các cài đặt được lưu trên trình duyệt của thiết bị này." />
      {msg && <Callout tone="success">{msg}</Callout>}

      <section className="card space-y-3 p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <UserRound className="size-5" /> Hồ sơ học viên
        </h2>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            setLearnerName(name.trim())
            setMsg('Đã lưu tên hiển thị.')
          }}
        >
          <label htmlFor="settings-name" className="sr-only">
            Tên hiển thị
          </label>
          <input id="settings-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên hiển thị" maxLength={40} />
          <button className="btn-primary" type="submit">
            Lưu
          </button>
        </form>
        <p className="text-xs text-slate-500">Không có tài khoản/đăng nhập: tên chỉ dùng để chào bạn trên Dashboard.</p>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">Giao diện</h2>
        <div>
          <div className="mb-2 text-sm font-medium">Chế độ màu</div>
          <div className="inline-flex rounded-lg border border-slate-300 p-1 dark:border-slate-700" role="radiogroup" aria-label="Chế độ màu">
            {(
              [
                ['light', 'Sáng', Sun],
                ['dark', 'Tối', Moon],
              ] as const
            ).map(([v, l, Icon]) => (
              <button key={v} type="button" role="radio" aria-checked={theme === v} onClick={() => setTheme(v)} className={`btn px-3 py-1.5 ${theme === v ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                <Icon className="size-4" /> {l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <Type className="size-4" /> Cỡ chữ
          </div>
          <div className="inline-flex rounded-lg border border-slate-300 p-1 dark:border-slate-700" role="radiogroup" aria-label="Cỡ chữ">
            {(
              [
                ['sm', 'Nhỏ'],
                ['md', 'Vừa'],
                ['lg', 'Lớn'],
              ] as [FontSize, string][]
            ).map(([v, l]) => (
              <button key={v} type="button" role="radio" aria-checked={fontSize === v} onClick={() => setFontSize(v)} className={`btn px-3 py-1.5 ${fontSize === v ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-sm font-medium">Hệ quản trị ở trang Áp dụng vào công việc</div>
          <DbmsSwitch />
          <p className="mt-1.5 text-xs text-slate-500">Chọn hệ đơn vị bạn đang dùng để trang đối chiếu chỉ hiện cú pháp của hệ đó.</p>
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 accent-brand-600" checked={confirmMutations} onChange={(e) => setConfirmMutations(e.target.checked)} />
          <span>
            <span className="font-medium">Cảnh báo trước khi chạy lệnh thay đổi dữ liệu</span>
            <span className="block text-slate-500">Hiển thị hộp xác nhận khi câu lệnh trong Playground có INSERT, UPDATE, DELETE, DROP, ALTER…</span>
          </span>
        </label>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">Dữ liệu</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <div className="flex items-center gap-2 font-medium">
              <Database className="size-4" /> Khôi phục dữ liệu Playground
            </div>
            <div className="text-slate-500">Khôi phục BANK_DEMO về dữ liệu gốc sau khi bạn thử INSERT/UPDATE/DELETE.</div>
          </div>
          <button type="button" className="btn-secondary shrink-0" onClick={() => setDialog('db')}>
            <RotateCcw className="size-4" /> Khôi phục dữ liệu
          </button>
        </div>
        <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="text-sm">
            <div className="flex items-center gap-2 font-medium text-rose-700 dark:text-rose-400">
              <Trash2 className="size-4" /> Xóa toàn bộ tiến độ học tập
            </div>
            <div className="text-slate-500">Xóa trạng thái chương, điểm quiz, bài tập và lịch sử Playground.</div>
          </div>
          <button type="button" className="btn-danger shrink-0" onClick={() => setDialog('progress')}>
            Xóa tiến độ
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={dialog !== null}
        title={dialog === 'progress' ? 'Xóa toàn bộ tiến độ?' : 'Khôi phục dữ liệu Playground?'}
        danger={dialog === 'progress'}
        confirmLabel={dialog === 'progress' ? 'Xóa vĩnh viễn' : 'Khôi phục'}
        onConfirm={doReset}
        onCancel={() => setDialog(null)}
      >
        {dialog === 'progress'
          ? 'Toàn bộ tiến độ, điểm số và lịch sử học tập trên thiết bị này sẽ bị xóa và không thể khôi phục.'
          : 'Mọi thay đổi bạn đã thực hiện trên database Playground (bảng mới, dòng thêm/sửa/xóa) sẽ mất. Tiến độ học tập không bị ảnh hưởng.'}
      </ConfirmDialog>
    </div>
  )
}
