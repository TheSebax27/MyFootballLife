import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}

function pageNumbers(page: number, pageCount: number): (number | '…')[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1)
  const nums = new Set([1, pageCount, page - 1, page, page + 1])
  const sorted = [...nums].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b)
  const result: (number | '…')[] = []
  let prev = 0
  for (const n of sorted) {
    if (prev && n - prev > 1) result.push('…')
    result.push(n)
    prev = n
  }
  return result
}

export function Pagination({ page, pageCount, onPageChange }: Props) {
  if (pageCount <= 1) return null

  return (
    <div className="mt-6 flex items-center justify-center gap-1">
      <Button
        variant="outline"
        size="icon"
        className="size-8"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft className="size-4" />
      </Button>

      {pageNumbers(page, pageCount).map((n, i) =>
        n === '…' ? (
          <span key={`dots-${i}`} className="px-1.5 text-sm text-muted-foreground">…</span>
        ) : (
          <Button
            key={n}
            variant={n === page ? 'default' : 'outline'}
            size="icon"
            className="size-8 text-sm"
            onClick={() => onPageChange(n)}
          >
            {n}
          </Button>
        )
      )}

      <Button
        variant="outline"
        size="icon"
        className="size-8"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  )
}
