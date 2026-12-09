import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DbmsFilter } from '@/data/workplace'

export type Theme = 'light' | 'dark'
export type FontSize = 'sm' | 'md' | 'lg'

interface SettingsState {
  theme: Theme
  fontSize: FontSize
  confirmMutations: boolean
  /** Hệ quản trị hiển thị ở trang Áp dụng vào công việc. */
  dbms: DbmsFilter
  setTheme: (t: Theme) => void
  setFontSize: (f: FontSize) => void
  setConfirmMutations: (v: boolean) => void
  setDbms: (d: DbmsFilter) => void
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'light',
      fontSize: 'md',
      confirmMutations: true,
      dbms: 'both',
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      setConfirmMutations: (confirmMutations) => set({ confirmMutations }),
      setDbms: (dbms) => set({ dbms }),
    }),
    { name: 'banksql-settings', version: 1 },
  ),
)
