import { useEffect, useState } from 'react'
import { db } from '@/features/playground/dbClient'

/** Theo dõi trạng thái khởi tạo SQLite; tự kích hoạt khởi tạo khi component cần database. */
export function useDbStatus(autoInit = true) {
  const [state, setState] = useState({ status: db.status, error: db.lastError })
  useEffect(() => {
    const unsub = db.subscribe((status, error) => setState({ status, error }))
    if (autoInit) db.ready().catch(() => {})
    return unsub
  }, [autoInit])
  return state
}
