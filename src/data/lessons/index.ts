import type { Lesson } from '@/types'

/** Mỗi chương là một file riêng (ch01.ts, ch02.ts, …), được tải theo nhu cầu để giảm dung lượng bundle. */
const modules = import.meta.glob<{ default: Lesson }>('./ch*.ts')

export const lessonIds = Object.keys(modules)
  .map((p) => p.match(/(ch\d+)\.ts$/)?.[1])
  .filter((x): x is string => !!x)
  .sort()

export async function loadLesson(id: string): Promise<Lesson | undefined> {
  const loader = modules[`./${id}.ts`]
  return loader ? (await loader()).default : undefined
}

export async function loadLessons(ids: string[]): Promise<Lesson[]> {
  const all = await Promise.all(ids.map(loadLesson))
  return all.filter((l): l is Lesson => !!l)
}
