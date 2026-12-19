'use client'

import * as React from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function toIsoDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseIsoDate(iso?: string): Date | null {
  if (!iso) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim())
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

export function formatReadableDate(iso: string, includeRelative = false): string {
  const date = parseIsoDate(iso)
  if (!date) return ''
  const formatted = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  if (!includeRelative) return formatted

  const today = new Date()
  const todayIso = toIsoDateString(today)
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
  const tomorrowIso = toIsoDateString(tomorrow)

  if (iso === todayIso) return `Today · ${formatted}`
  if (iso === tomorrowIso) return `Tomorrow · ${formatted}`
  return formatted
}

export function DatePicker({
  value,
  onChange,
  minDate,
  placeholder = 'Select date',
  className,
  disabled = false,
}: {
  value: string
  onChange: (nextIso: string) => void
  minDate?: string
  placeholder?: string
  className?: string
  disabled?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  const selectedDate = React.useMemo(() => parseIsoDate(value), [value])
  const todayIso = React.useMemo(() => toIsoDateString(new Date()), [])

  const [viewMonth, setViewMonth] = React.useState(() => {
    const base = selectedDate ?? new Date()
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })

  React.useEffect(() => {
    if (open && selectedDate) {
      setViewMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1))
    }
  }, [open, selectedDate])

  React.useEffect(() => {
    if (!open) return
    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const year = viewMonth.getFullYear()
  const month = viewMonth.getMonth()
  const firstDayOffset = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells: Array<{ day: number; iso: string } | null> = []
  for (let i = 0; i < firstDayOffset; i++) {
    cells.push(null)
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      day,
      iso: toIsoDateString(new Date(year, month, day)),
    })
  }

  function handleQuickSelect(offsetDays: number) {
    const now = new Date()
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays)
    const targetIso = toIsoDateString(target)
    if (minDate && targetIso < minDate) return
    onChange(targetIso)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-input bg-card px-3.5 py-2 text-left text-sm font-medium shadow-2xs transition-colors hover:border-primary/40 hover:bg-background/60 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50',
          open && 'border-primary ring-2 ring-primary/20',
        )}
      >
        <span className={cn('truncate', !value && 'text-muted-foreground')}>
          {value ? formatReadableDate(value) : placeholder}
        </span>
        <CalendarDays className={cn('size-4 shrink-0', open ? 'text-primary' : 'text-muted-foreground')} />
      </button>

      {open ? (
        <div
          className="absolute left-0 top-[calc(100%+6px)] z-50 w-72 rounded-2xl border border-border bg-card p-3.5 shadow-xl ring-1 ring-[#071d49]/5"
          role="dialog"
          aria-label="Choose date"
        >
          {/* Month Header */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setViewMonth(new Date(year, month - 1, 1))}
              className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="text-sm font-bold text-foreground">
              {MONTHS[month]} {year}
            </span>
            <button
              type="button"
              onClick={() => setViewMonth(new Date(year, month + 1, 1))}
              className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground"
              aria-label="Next month"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-semibold text-muted-foreground">
            {WEEKDAYS.map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>

          {/* Day Grid */}
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((cell, idx) => {
              if (!cell) return <span key={`empty-${idx}`} />
              const isSelected = cell.iso === value
              const isToday = cell.iso === todayIso
              const isDisabled = Boolean(minDate && cell.iso < minDate)

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    onChange(cell.iso)
                    setOpen(false)
                  }}
                  className={cn(
                    'grid h-8 w-full place-items-center rounded-lg text-xs font-medium transition',
                    isSelected
                      ? 'bg-primary font-bold text-primary-foreground shadow-xs'
                      : isToday
                        ? 'border border-primary/50 bg-primary/10 font-bold text-primary hover:bg-primary/20'
                        : 'text-foreground hover:bg-muted',
                    isDisabled && 'cursor-not-allowed opacity-35 hover:bg-transparent',
                  )}
                >
                  {cell.day}
                </button>
              )
            })}
          </div>

          {/* Quick Shortcuts */}
          <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-border pt-2.5">
            <button
              type="button"
              onClick={() => handleQuickSelect(0)}
              className="flex-1 rounded-lg bg-muted/70 py-1.5 text-[11px] font-semibold text-foreground transition hover:bg-muted"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => handleQuickSelect(1)}
              className="flex-1 rounded-lg bg-muted/70 py-1.5 text-[11px] font-semibold text-foreground transition hover:bg-muted"
            >
              Tomorrow
            </button>
            <button
              type="button"
              onClick={() => handleQuickSelect(7)}
              className="flex-1 rounded-lg bg-muted/70 py-1.5 text-[11px] font-semibold text-foreground transition hover:bg-muted"
            >
              Next Week
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
