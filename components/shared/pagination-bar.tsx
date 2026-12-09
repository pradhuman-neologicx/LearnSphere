'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Select } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export function PaginationBar({
  page,
  limit,
  total,
  totalPages,
  limitOptions = [5, 10, 25, 50],
  itemLabel = 'items',
  onPageChange,
  onLimitChange,
}: {
  page: number
  limit: number
  total: number
  totalPages: number
  limitOptions?: number[]
  itemLabel?: string
  onPageChange: (nextPage: number) => void
  onLimitChange: (nextLimit: number) => void
}) {
  const safeTotalPages = Math.max(1, totalPages)
  const start = total === 0 ? 0 : (page - 1) * limit + 1
  const end = Math.min(total, page * limit)

  const pageNumbers = Array.from({ length: safeTotalPages }, (_, idx) => idx + 1)

  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-3.5 sm:flex-row">
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>
          Showing <strong className="text-foreground">{start}</strong>–
          <strong className="text-foreground">{end}</strong> of{' '}
          <strong className="text-foreground">{total}</strong> {itemLabel}
        </span>

        <label className="inline-flex items-center gap-2">
          <span>Show</span>
          <Select
            value={String(limit)}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            aria-label={`Items per page (${itemLabel})`}
            className="h-8 rounded-lg px-2.5 py-1 text-xs"
          >
            {limitOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </Select>
          <span>per page</span>
        </label>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-45"
        >
          <ChevronLeft className="size-3.5" /> Prev
        </button>

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            aria-current={num === page ? 'page' : undefined}
            className={cn(
              'grid size-8 place-items-center rounded-lg text-xs font-semibold transition-colors',
              num === page
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-foreground hover:bg-muted',
            )}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-45"
        >
          Next <ChevronRight className="size-3.5" />
        </button>
      </div>
    </div>
  )
}
