import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Nội dung đang soạn trong Playground – giữ lại khi chuyển trang hoặc tải lại. */
interface DraftState {
  draft: string
  history: { sql: string; at: string; ok: boolean }[]
  setDraft: (sql: string) => void
  pushHistory: (sql: string, ok: boolean) => void
  clearHistory: () => void
}

export const DEFAULT_DRAFT = `-- Chào mừng đến với SQL Playground!
-- Nhấn Ctrl+Enter (hoặc ⌘+Enter) để chạy.
SELECT branch_code, branch_name, city, region
FROM BRANCHES
ORDER BY branch_id;`

export const usePlaygroundDraft = create<DraftState>()(
  persist(
    (set) => ({
      draft: DEFAULT_DRAFT,
      history: [],
      setDraft: (draft) => set({ draft }),
      pushHistory: (sql, ok) =>
        set((s) => ({ history: [{ sql, ok, at: new Date().toISOString() }, ...s.history.filter((h) => h.sql !== sql)].slice(0, 30) })),
      clearHistory: () => set({ history: [] }),
    }),
    { name: 'banksql-playground', version: 1 },
  ),
)
