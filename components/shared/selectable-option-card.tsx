'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SelectableOptionCard({
  title,
  subtitle,
  selected,
  onToggle,
}: {
  title: string
  subtitle: string
  selected: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        'flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-colors',
        selected
          ? 'border-primary bg-primary/8 text-foreground'
          : 'border-border bg-card text-foreground hover:bg-muted/60',
      )}
    >
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold">{title}</p>
        <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>
      </div>
      <span
        className={cn(
          'mt-0.5 grid size-4 shrink-0 place-items-center rounded border',
          selected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-card',
        )}
      >
        {selected ? <Check className="size-3" /> : null}
      </span>
    </button>
  )
}
