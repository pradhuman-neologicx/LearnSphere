'use client'

import Link from 'next/link'
import { Building2, Eye, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { Institution } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function InstitutionCard({
  org,
  busy,
  onToggleStatus,
}: {
  org: Institution
  busy: boolean
  onToggleStatus: (org: Institution) => void
}) {
  const isActive = org.status === 'Active'

  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="grid size-10 place-items-center rounded-xl bg-muted text-primary">
          <Building2 className="size-5" />
        </span>

        <button
          type="button"
          disabled={busy}
          onClick={() => onToggleStatus(org)}
          title={`Click to mark ${isActive ? 'Inactive' : 'Active'}`}
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50',
            isActive
              ? 'border-success-border bg-success-soft text-success-text hover:bg-success-soft'
              : 'border-destructive-border bg-destructive-soft text-destructive-text hover:bg-destructive-soft',
          )}
        >
          <span
            className={cn(
              'size-2 rounded-full',
              isActive ? 'bg-success' : 'bg-destructive',
            )}
          />
          {busy ? 'Updating…' : org.status}
        </button>
      </div>

      <Link
        href={`/admin/institutions/${org.id}`}
        className="mt-4 text-base font-bold text-foreground hover:text-primary"
      >
        {org.name}
      </Link>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {org.domain}
        {org.location ? ` · ${org.location}` : ''}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs">
        <Badge variant="outline">{org.plan}</Badge>
        <span className="font-semibold text-foreground">
          {org.activeStudents} students · {org.activeInstructors} instructors ·{' '}
          {org.activeCourses} courses
        </span>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-4">
        <Link
          href={`/admin/institutions/${org.id}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
        >
          <Eye className="size-3.5 text-primary" /> View
        </Link>
        <Link
          href={`/admin/institutions/${org.id}/edit`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
        >
          <Pencil className="size-3.5 text-muted-foreground" /> Edit
        </Link>
      </div>
    </Card>
  )
}
