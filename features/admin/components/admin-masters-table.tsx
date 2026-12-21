'use client'

import { Eye, Pencil } from 'lucide-react'
import { Card } from '@/components/ui/card'
import type { MasterRecord } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function AdminMastersTable({
  items,
  singularLabel,
  subtitleLabel,
  togglingId,
  onToggleStatus,
  onView,
  onEdit,
}: {
  items: MasterRecord[]
  singularLabel: string
  subtitleLabel: string
  togglingId: string
  onToggleStatus: (item: MasterRecord) => void
  onView: (item: MasterRecord) => void
  onEdit: (item: MasterRecord) => void
}) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5 font-semibold">{singularLabel} Name</th>
              <th className="px-5 py-3.5 font-semibold">{subtitleLabel}</th>
              <th className="px-5 py-3.5 font-semibold">Created</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item) => {
              const isActive = item.status === 'Active'
              const busy = togglingId === item.id
              return (
                <tr key={item.id} className="hover:bg-muted/30">
                  <td className="px-5 py-4 font-semibold text-foreground">{item.name}</td>
                  <td className="px-5 py-4 text-xs text-muted-foreground">
                    {item.subtitle || '—'}
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-foreground">
                    {item.createdAt}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onToggleStatus(item)}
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
                      {busy ? 'Updating…' : item.status}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onView(item)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                      >
                        <Eye className="size-3.5 text-primary" /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                      >
                        <Pencil className="size-3.5 text-muted-foreground" /> Edit
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
