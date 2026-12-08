import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X, UserRound } from 'lucide-react'
import { NAV_ITEMS } from './nav'
import { Loading, ProgressBar } from '@/components/ui/primitives'
import { useProgress } from '@/features/progress/store'
import { overallProgress } from '@/features/progress/scoring'
import { useSettings } from '@/features/progress/settings'
import { ScrollLink } from '@/components/ui/ScrollLink'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-lg" aria-label="QUERYLAB ACADEMY – về Dashboard">
      <svg viewBox="0 0 64 64" className="size-9" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#0f4c81" />
        <ellipse cx="32" cy="18" rx="16" ry="6" fill="#f5b700" />
        <path d="M16 18v28c0 3.3 7.2 6 16 6s16-2.7 16-6V18" fill="none" stroke="#fff" strokeWidth="4" />
        <path d="M16 32c0 3.3 7.2 6 16 6s16-2.7 16-6" fill="none" stroke="#fff" strokeWidth="4" />
      </svg>
      <div className="leading-tight">
        <div className="text-[0.95rem] font-extrabold tracking-tight text-brand-800 dark:text-white">QUERYLAB</div>
        <div className="text-[0.65rem] font-semibold tracking-[0.2em] text-gold-500">ACADEMY</div>
      </div>
    </Link>
  )
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Điều hướng chính" className="flex flex-col gap-0.5">
      {NAV_ITEMS.map(({ to, label, Icon, ...rest }) => (
        <NavLink
          key={to}
          to={to}
          end={'end' in rest}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? 'bg-brand-600 text-white shadow-sm dark:bg-brand-500' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
            }`
          }
        >
          <Icon className="size-[1.1rem] shrink-0" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AppLayout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const chapters = useProgress((s) => s.chapters)
  const learnerName = useProgress((s) => s.learnerName)
  const { theme, setTheme, fontSize } = useSettings()
  const progress = overallProgress(chapters)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.font = fontSize
  }, [theme, fontSize])
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0 })
  }, [location.pathname, location.hash])

  return (
    <div className="min-h-dvh">
      <ScrollLink to="main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow">
        Bỏ qua điều hướng
      </ScrollLink>

      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-5 lg:flex dark:border-slate-800 dark:bg-slate-900">
        <Logo />
        <div className="mt-6 flex-1 overflow-y-auto">
          <SidebarNav />
        </div>
        <div className="mt-4 rounded-xl bg-brand-50 p-3 text-xs text-brand-900 dark:bg-brand-950 dark:text-brand-100">
          <div className="font-semibold">Dữ liệu giả lập 100%</div>
          <p className="mt-1 leading-5 opacity-80">BANK_DEMO chỉ chạy trong trình duyệt của bạn, không kết nối hệ thống ngân hàng thật.</p>
        </div>
      </aside>

      {/* Drawer mobile */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu điều hướng">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white px-4 py-5 shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <Logo />
              <button type="button" className="btn-ghost p-2" onClick={() => setOpen(false)} aria-label="Đóng menu">
                <X className="size-5" />
              </button>
            </div>
            <div className="mt-6 overflow-y-auto">
              <SidebarNav onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/85">
          <button type="button" className="btn-ghost -ml-1 p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Mở menu">
            <Menu className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              SQL cho nghiệp vụ ngân hàng<span className="hidden sm:inline"> — từ nền tảng đến phân tích và báo cáo</span>
            </div>
            <div className="mt-1 flex max-w-xs items-center gap-2">
              <ProgressBar value={progress.ratio} label="Tiến độ khóa học" />
              <span className="shrink-0 text-xs tabular-nums text-slate-500">
                {progress.done}/{progress.total}
              </span>
            </div>
          </div>
          <button type="button" className="btn-ghost p-2" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}>
            {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <Link to="/settings" className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800" aria-label="Tài khoản học viên">
            <span className="grid size-7 place-items-center rounded-full bg-brand-600 text-white">
              <UserRound className="size-4" aria-hidden />
            </span>
            <span className="hidden max-w-[9rem] truncate sm:inline">{learnerName || 'Học viên'}</span>
          </Link>
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
