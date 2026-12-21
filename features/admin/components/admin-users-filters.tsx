'use client'

import { Building2, Search } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import type { AdminUserStatus, Institution } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function AdminUsersFilters({
  query,
  roleFilter,
  institutionFilter,
  statusFilter,
  institutions,
  isSuperAdmin,
  scopedInstitutionName,
  onQueryChange,
  onRoleChange,
  onInstitutionChange,
  onStatusChange,
}: {
  query: string
  roleFilter: 'all' | 'student' | 'instructor' | 'admin'
  institutionFilter: string
  statusFilter: 'all' | AdminUserStatus
  institutions: Institution[]
  isSuperAdmin: boolean
  scopedInstitutionName?: string
  onQueryChange: (val: string) => void
  onRoleChange: (val: 'all' | 'student' | 'instructor' | 'admin') => void
  onInstitutionChange: (val: string) => void
  onStatusChange: (val: 'all' | AdminUserStatus) => void
}) {
  return (
    <Card className="p-4">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by name or email…"
            aria-label="Search users"
            className="pl-10"
          />
        </div>

        <div className="md:col-span-2">
          <Select
            value={roleFilter}
            onChange={(e) =>
              onRoleChange(e.target.value as 'all' | 'student' | 'instructor' | 'admin')
            }
            aria-label="Filter by role"
            className="w-full"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="instructor">Instructors</option>
            {isSuperAdmin ? <option value="admin">Admins</option> : null}
          </Select>
        </div>

        {isSuperAdmin ? (
          <div className="md:col-span-3">
            <Select
              value={institutionFilter}
              onChange={(e) => onInstitutionChange(e.target.value)}
              aria-label="Filter by institution"
              className="w-full"
            >
              <option value="all">All Institutions</option>
              <option value="unassigned">Unassigned</option>
              {institutions.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </Select>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/60 px-3 text-xs font-semibold text-foreground md:col-span-3">
            <Building2 className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{scopedInstitutionName ?? 'Your Institution'}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 rounded-xl bg-muted p-1 md:col-span-3">
          {(['all', 'Active', 'Inactive'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onStatusChange(tab)}
              className={cn(
                'flex-1 rounded-lg py-2 text-xs font-semibold capitalize transition-colors',
                statusFilter === tab
                  ? 'bg-card text-primary shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
    </Card>
  )
}
