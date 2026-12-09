import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  hint,
  icon,
  className,
}: {
  label: string
  value: string | number
  hint?: string
  icon: ReactNode
  className?: string
}) {
  return (
    <Card className={cn('p-5 transition-shadow hover:shadow-sm', className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-primary">
          {icon}
        </span>
      </div>
      <div className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {value}
      </div>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </Card>
  )
}
