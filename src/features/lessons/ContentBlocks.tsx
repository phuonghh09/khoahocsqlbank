import type { ContentBlock } from '@/types'
import { RichText } from '@/components/ui/RichText'
import { Callout } from '@/components/ui/primitives'
import { SqlCode } from '@/components/ui/SqlCode'
import { RunnableSql } from './RunnableSql'

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="prose-lesson space-y-4">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return (
              <p key={i}>
                <RichText text={b.text} />
              </p>
            )
          case 'heading':
            return (
              <h3 key={i} className="pt-2 text-lg font-semibold text-slate-900 dark:text-white">
                {b.text}
              </h3>
            )
          case 'list': {
            const Tag = b.ordered ? 'ol' : 'ul'
            return (
              <Tag key={i} className={`space-y-1.5 pl-6 ${b.ordered ? 'list-decimal' : 'list-disc'} marker:text-brand-500`}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    <RichText text={it} />
                  </li>
                ))}
              </Tag>
            )
          }
          case 'callout':
            return (
              <Callout key={i} tone={b.tone} title={b.title}>
                {b.text}
              </Callout>
            )
          case 'table':
            return (
              <figure key={i} className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-100 dark:bg-slate-800">
                    <tr>
                      {b.headers.map((h, j) => (
                        <th key={j} scope="col" className="whitespace-nowrap px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
                    {b.rows.map((r, j) => (
                      <tr key={j}>
                        {r.map((c, k) => (
                          <td key={k} className={`px-3 py-2 align-top ${typeof c === 'number' ? 'text-right tabular-nums' : ''}`}>
                            {c === null ? <span className="rounded bg-slate-100 px-1 text-xs italic text-slate-400 dark:bg-slate-800">NULL</span> : typeof c === 'number' ? c.toLocaleString('vi-VN') : <RichText text={c} />}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {b.caption && <figcaption className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">{b.caption}</figcaption>}
              </figure>
            )
          case 'code':
            return b.runnable ? <RunnableSql key={i} sql={b.sql} caption={b.caption} /> : <SqlCode key={i} sql={b.sql} caption={b.caption} showPlayground={false} />
          case 'diagram':
            return (
              <figure key={i} className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <pre className="font-mono text-xs leading-5 text-slate-700 dark:text-slate-300">{b.text}</pre>
                {b.caption && <figcaption className="mt-2 text-xs text-slate-500">{b.caption}</figcaption>}
              </figure>
            )
        }
      })}
    </div>
  )
}
