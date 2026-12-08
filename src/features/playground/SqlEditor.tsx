import { useMemo } from 'react'
import CodeMirror, { keymap, Prec } from '@uiw/react-codemirror'
import { sql, SQLite } from '@codemirror/lang-sql'
import { TABLE_DOCS } from '@/data/bank-demo/schema'
import { useSettings } from '@/features/progress/settings'

const schema = Object.fromEntries(TABLE_DOCS.map((t) => [t.name, t.columns.map((c) => c.name)]))

interface Props {
  value: string
  onChange: (v: string) => void
  onRun?: () => void
  minHeight?: string
  maxHeight?: string
  ariaLabel?: string
  placeholder?: string
}

export default function SqlEditor({ value, onChange, onRun, minHeight = '140px', maxHeight = '420px', ariaLabel = 'Trình soạn thảo SQL', placeholder }: Props) {
  const theme = useSettings((s) => s.theme)
  const extensions = useMemo(
    () => [
      sql({ dialect: SQLite, schema, upperCaseKeywords: true }),
      Prec.highest(
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              onRun?.()
              return true
            },
          },
        ]),
      ),
    ],
    [onRun],
  )
  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/25 dark:border-slate-700 dark:bg-[#282c34]">
      <CodeMirror
        value={value}
        onChange={onChange}
        extensions={extensions}
        theme={theme === 'dark' ? 'dark' : 'light'}
        minHeight={minHeight}
        maxHeight={maxHeight}
        placeholder={placeholder}
        aria-label={ariaLabel}
        basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true, autocompletion: true, tabSize: 2 }}
      />
    </div>
  )
}
