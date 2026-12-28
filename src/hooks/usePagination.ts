import { useEffect, useState } from 'react'

export function usePagination<T>(items: T[], pageSize: number, resetKey?: unknown) {
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [resetKey])

  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  const clampedPage = Math.min(page, pageCount)
  const paginated = items.slice((clampedPage - 1) * pageSize, clampedPage * pageSize)

  return { page: clampedPage, pageCount, paginated, setPage }
}
