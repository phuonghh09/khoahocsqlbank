import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'light' | 'dark'
export type FontSize = 'sm' | 'md' | 'lg'

interface SettingsState {
  theme: Theme
  fontSize: FontSize
  confirmMutations: boolean
  setTheme: (t: Theme) => void
  setFontSize: (f: FontSize) => void
  setConfirmMutations: (v: boolean) => void
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'light',
      fontSize: 'md',
      confirmMutations: true,
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      setConfirmMutations: (confirmMutations) => set({ confirmMutations }),
    }),
    { name: 'banksql-settings', version: 1 },
  ),
)
