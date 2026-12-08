import { useEffect, useState } from 'react'
import { SCROLL_TARGET_EVENT } from '@/components/ui/ScrollLink'

/**
 * Trả về id của phần đang được đọc: phần cuối cùng có mép trên đã cuộn qua vạch `offset` (px tính từ đỉnh màn hình).
 * Khi đã cuộn tới cuối trang thì chọn phần cuối cùng.
 * Khi người học bấm mục lục (ScrollLink), mục được bấm sáng ngay và giữ nguyên tới khi cuộn mượt kết thúc.
 */
export function useScrollSpy(ids: readonly string[], offset = 120, enabled = true) {
  const [active, setActive] = useState<string | null>(ids[0] ?? null)
  const key = ids.join('|')

  useEffect(() => {
    if (!enabled) return
    let frame = 0
    let lockTimer = 0
    let locked = false
    const update = () => {
      frame = 0
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let current: string | null = ids[0] ?? null
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top - offset <= 0) current = id
      }
      if (atBottom && ids.length) current = ids[ids.length - 1]
      setActive(current)
    }
    const unlockSoon = () => {
      window.clearTimeout(lockTimer)
      lockTimer = window.setTimeout(() => {
        locked = false
        update()
      }, 150)
    }
    const onScroll = () => {
      if (locked) return unlockSoon() // đang cuộn tới mục vừa bấm: chờ cuộn dừng rồi mới tính lại
      if (!frame) frame = requestAnimationFrame(update)
    }
    const onTarget = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      if (!ids.includes(id)) return
      locked = true
      setActive(id)
      unlockSoon()
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener(SCROLL_TARGET_EVENT, onTarget)
    return () => {
      window.removeEventListener(SCROLL_TARGET_EVENT, onTarget)
      window.clearTimeout(lockTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, offset, enabled])

  return active
}
