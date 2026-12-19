'use client'

import { Building2, Lock } from 'lucide-react'

export function LockedInstitutionField({
  institutionName,
  label = 'Institution',
}: {
  institutionName: string
  label?: string
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
        <Building2 className="size-3.5 text-primary" /> {label}
      </label>
      <div className="flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-border bg-muted/70 px-3 text-sm font-medium text-foreground">
        <span className="truncate">{institutionName}</span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold text-muted-foreground ring-1 ring-border">
          <Lock className="size-2.5" /> Locked
        </span>
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">
        Automatically locked to your assigned institution.
      </p>
    </div>
  )
}
