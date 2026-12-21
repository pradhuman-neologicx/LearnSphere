'use client'

import Link from 'next/link'
import { Building2, Eye, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { AdminUserRow, Course } from '@/lib/api/types'
import { cn } from '@/lib/utils'

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
}

export function AdminUsersTable({
  users,
  togglingId,
  isSuperAdmin,
  getUserCourses,
  getInstitutionName,
  onToggleStatus,
}: {
  users: AdminUserRow[]
  togglingId: string
  isSuperAdmin: boolean
  getUserCourses: (courseIds: string[]) => Course[]
  getInstitutionName: (institutionId?: string) => string
  onToggleStatus: (user: AdminUserRow) => void
}) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5 font-semibold">User</th>
              <th className="px-5 py-3.5 font-semibold">Role</th>
              <th className="px-5 py-3.5 font-semibold">Institution</th>
              <th className="px-5 py-3.5 font-semibold">Joined</th>
              <th className="px-5 py-3.5 font-semibold">Courses</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((user) => {
              const isActive = user.status === 'Active'
              const busy = togglingId === user.id
              const assigned = getUserCourses(user.courseIds ?? [])

              return (
                <tr key={user.id} className="hover:bg-muted/30">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {getInitials(user.name)}
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/users/${user.id}`}
                          className="truncate font-semibold text-foreground hover:text-primary"
                        >
                          {user.name}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      variant={user.role === 'admin' ? 'default' : 'outline'}
                      className="capitalize"
                    >
                      {user.role === 'admin' ? 'Admin' : user.role}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    {user.institutionId ? (
                      isSuperAdmin ? (
                        <Link
                          href={`/admin/institutions/${user.institutionId}`}
                          className="inline-flex max-w-44 items-center gap-1.5 truncate rounded-full bg-primary/8 px-2.5 py-0.5 font-medium text-foreground hover:bg-primary/15"
                        >
                          <Building2 className="size-3 shrink-0 text-primary" />
                          <span className="truncate">
                            {getInstitutionName(user.institutionId)}
                          </span>
                        </Link>
                      ) : (
                        <span className="inline-flex max-w-44 items-center gap-1.5 truncate rounded-full bg-primary/8 px-2.5 py-0.5 font-medium text-foreground">
                          <Building2 className="size-3 shrink-0 text-primary" />
                          <span className="truncate">
                            {getInstitutionName(user.institutionId)}
                          </span>
                        </span>
                      )
                    ) : (
                      <span className="text-muted-foreground">Unassigned</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-foreground">
                    {user.joinedAt}
                  </td>
                  <td className="px-5 py-4 text-xs">
                    {assigned.length === 0 ? (
                      <span className="text-muted-foreground">None assigned</span>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="max-w-44 truncate rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
                          {assigned[0].title}
                        </span>
                        {assigned.length > 1 ? (
                          <Badge variant="default" className="text-[11px]">
                            +{assigned.length - 1} more
                          </Badge>
                        ) : null}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onToggleStatus(user)}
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
                      {busy ? 'Updating…' : user.status}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/users/${user.id}`}
                        aria-label={`View ${user.name}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                      >
                        <Eye className="size-3.5 text-primary" /> View
                      </Link>
                      <Link
                        href={`/admin/users/${user.id}/edit`}
                        aria-label={`Edit ${user.name}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                      >
                        <Pencil className="size-3.5 text-muted-foreground" /> Edit
                      </Link>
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
