import { useEffect, useRef, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Circle, CircleDot, Info, Loader2, Lightbulb, Landmark } from 'lucide-react'
import type { ChapterStatus, Difficulty } from '@/types'
import { RichText } from './RichText'

export function ProgressBar({ value, className = '', label, tone = 'brand' }: { value: number; className?: string; label?: string; tone?: 'brand' | 'emerald' | 'gold' }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)))
  const color = tone === 'emerald' ? 'bg-emerald-500' : tone === 'gold' ? 'bg-gold-500' : 'bg-brand-600 dark:bg-brand-400'
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${className}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? 'Tiến độ'}>
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  )
}

const STATUS_META: Record<ChapterStatus, { label: string; cls: string; Icon: typeof Circle }> = {
  'not-started': { label: 'Chưa học', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400', Icon: Circle },
  'in-progress': { label: 'Đang học', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300', Icon: CircleDot },
  completed: { label: 'Hoàn thành', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300', Icon: CheckCircle2 },
}

export function StatusBadge({ status }: { status: ChapterStatus }) {
  const { label, cls, Icon } = STATUS_META[status]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  )
}

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { basic: 'Cơ bản', medium: 'Trung bình', challenge: 'Thử thách' }
export function DifficultyBadge({ level }: { level: Difficulty }) {
  const cls = {
    basic: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
    medium: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300',
    challenge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
  }[level]
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{DIFFICULTY_LABEL[level]}</span>
}

export function Badge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300 ${className}`}>{children}</span>
}

export function Callout({ tone, title, children }: { tone: 'info' | 'tip' | 'warning' | 'bank' | 'success' | 'error'; title?: string; children: ReactNode }) {
  const meta = {
    info: { cls: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100', Icon: Info, def: 'Lưu ý' },
    tip: { cls: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100', Icon: Lightbulb, def: 'Mẹo' },
    warning: { cls: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100', Icon: AlertTriangle, def: 'Cảnh báo' },
    bank: { cls: 'border-brand-200 bg-brand-50 text-brand-900 dark:border-brand-900 dark:bg-brand-950/60 dark:text-brand-100', Icon: Landmark, def: 'Góc nghiệp vụ' },
    success: { cls: 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100', Icon: CheckCircle2, def: 'Thành công' },
    error: { cls: 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100', Icon: AlertTriangle, def: 'Lỗi' },
  }[tone]
  return (
    <div className={`flex gap-3 rounded-xl border px-4 py-3 text-sm leading-6 ${meta.cls}`} role={tone === 'error' ? 'alert' : undefined}>
      <meta.Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="min-w-0">
        <div className="font-semibold">{title ?? meta.def}</div>
        <div className="mt-0.5">{typeof children === 'string' ? <RichText text={children} /> : children}</div>
      </div>
    </div>
  )
}

export function Loading({ label = 'Đang tải…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      {label}
    </div>
  )
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-700">
      {icon && <div className="text-slate-400">{icon}</div>}
      <div className="font-medium text-slate-700 dark:text-slate-200">{title}</div>
      {children && <div className="max-w-md text-sm text-slate-500">{children}</div>}
    </div>
  )
}

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">{eyebrow}</div>}
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{title}</h1>
        {description && <p className="mt-1.5 max-w-3xl text-slate-600 dark:text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

interface ConfirmProps {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Hộp thoại xác nhận dùng <dialog> gốc: có focus trap và đóng bằng Esc. */
export function ConfirmDialog({ open, title, children, confirmLabel = 'Xác nhận', danger, onConfirm, onCancel }: ConfirmProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-xl backdrop:bg-slate-900/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
    >
      <div className="p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          {danger && <AlertTriangle className="size-5 text-rose-600" aria-hidden />}
          {title}
        </h2>
        <div className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{children}</div>
      </div>
      <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/40">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Hủy
        </button>
        <button type="button" className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm} autoFocus>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}

export function StatCard({ icon, label, value, sub }: { icon: ReactNode; label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="card flex items-start gap-3 p-4">
      <div className="rounded-xl bg-brand-50 p-2.5 text-brand-700 dark:bg-brand-950 dark:text-brand-300">{icon}</div>
      <div className="min-w-0">
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
        <div className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums dark:text-white">{value}</div>
        {sub && <div className="mt-0.5 text-xs text-slate-500">{sub}</div>}
      </div>
    </div>
  )
}
