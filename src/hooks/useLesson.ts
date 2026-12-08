import { useEffect, useState } from 'react'
import { loadLesson, loadLessons } from '@/data/lessons'
import type { Lesson } from '@/types'

type State<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error'; error: string }

export function useLesson(id: string | undefined): State<Lesson | undefined> {
  const [state, setState] = useState<State<Lesson | undefined>>({ status: 'loading' })
  useEffect(() => {
    let alive = true
    setState({ status: 'loading' })
    if (!id) {
      setState({ status: 'ready', data: undefined })
      return
    }
    loadLesson(id).then(
      (data) => alive && setState({ status: 'ready', data }),
      (e: unknown) => alive && setState({ status: 'error', error: String(e) }),
    )
    return () => {
      alive = false
    }
  }, [id])
  return state
}

export function useLessons(ids: string[]): State<Lesson[]> {
  const key = ids.join(',')
  const [state, setState] = useState<State<Lesson[]>>({ status: 'loading' })
  useEffect(() => {
    let alive = true
    setState({ status: 'loading' })
    loadLessons(key ? key.split(',') : []).then(
      (data) => alive && setState({ status: 'ready', data }),
      (e: unknown) => alive && setState({ status: 'error', error: String(e) }),
    )
    return () => {
      alive = false
    }
  }, [key])
  return state
}
