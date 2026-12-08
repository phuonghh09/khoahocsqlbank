import type { Level } from '@/types'

/** Lớp Tailwind cho từng màu cấp độ (viết đầy đủ để Tailwind quét được). */
export const LEVEL_COLOR: Record<Level['color'], { soft: string; bar: string; ring: string }> = {
  sky: { soft: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300', bar: 'bg-sky-500', ring: 'border-sky-300' },
  emerald: { soft: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300', bar: 'bg-emerald-500', ring: 'border-emerald-300' },
  violet: { soft: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300', bar: 'bg-violet-500', ring: 'border-violet-300' },
  amber: { soft: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300', bar: 'bg-amber-500', ring: 'border-amber-300' },
  rose: { soft: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300', bar: 'bg-rose-500', ring: 'border-rose-300' },
  slate: { soft: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200', bar: 'bg-slate-500', ring: 'border-slate-300' },
}
