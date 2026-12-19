'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Building2,
  CheckCircle2,
  Eye,
  GraduationCap,
  Pencil,
  Plus,
  Search,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PaginationBar } from '@/components/shared/pagination-bar'
import { StatCard } from '@/components/shared/stat-card'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, AdminUserStatus, Course, Institution } from '@/lib/api/types'
import { cn } from '@/lib/utils'

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function AdminUsersClient({
  initialUsers,
  availableCourses,
  institutions,
  initialRoleFilter = 'all',
  initialInstitutionFilter = 'all',
  isSuperAdmin = true,
  scopedInstitutionName,
}: {
  initialUsers: AdminUserRow[]
  availableCourses: Course[]
  institutions: Institution[]
  initialRoleFilter?: 'all' | 'student' | 'instructor' | 'admin'
  initialInstitutionFilter?: string
  isSuperAdmin?: boolean
  scopedInstitutionName?: string
}) {
  const initialFiltered = initialUsers.filter((u) => {
    const matchesRole = initialRoleFilter === 'all' || u.role === initialRoleFilter
    const matchesInst =
      initialInstitutionFilter === 'all' ||
      (initialInstitutionFilter === 'unassigned'
        ? !u.institutionId
        : u.institutionId === initialInstitutionFilter)
    return matchesRole && matchesInst
  })
  const [limit, setLimit] = useState(5)
  const [page, setPage] = useState(1)
  const [users, setUsers] = useState<AdminUserRow[]>(initialFiltered.slice(0, 5))
  const [total, setTotal] = useState(initialFiltered.length)
  const [totalPages, setTotalPages] = useState(
    Math.max(1, Math.ceil(initialFiltered.length / 5)),
  )
  const [stats, setStats] = useState({
    total: initialUsers.length,
    active: initialUsers.filter((u) => u.status === 'Active').length,
    inactive: initialUsers.filter((u) => u.status === 'Inactive').length,
    instructors: initialUsers.filter((u) => u.role === 'instructor').length,
  })
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'instructor' | 'admin'>(
    initialRoleFilter,
  )
  const [institutionFilter, setInstitutionFilter] = useState(initialInstitutionFilter)
  const [statusFilter, setStatusFilter] = useState<'all' | AdminUserStatus>('all')
  const [notice, setNotice] = useState('')
  const [togglingId, setTogglingId] = useState('')

  const loadUsers = useCallback(
    async (targetPage: number, targetLimit: number) => {
      try {
        const res = await adminService.getUsers({
          page: targetPage,
          limit: targetLimit,
          q: query || undefined,
          role: roleFilter,
          institutionId: institutionFilter,
          status: statusFilter,
        })
        setUsers(res.data.items)
        setTotal(res.data.total)
        setPage(res.data.page)
        setTotalPages(res.data.totalPages)
        setStats(res.data.stats)
      } catch {
        // Ignore transient errors
      }
    },
    [query, roleFilter, institutionFilter, statusFilter],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadUsers(page, limit)
    }, 120)
    return () => window.clearTimeout(timer)
  }, [loadUsers, page, limit])

  function showNotice(message: string) {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3200)
  }

  function getUserCourses(courseIds: string[]) {
    return availableCourses.filter((c) => courseIds.includes(c.id))
  }

  function getInstitutionName(institutionId?: string) {
    if (!institutionId) return 'Unassigned'
    return institutions.find((org) => org.id === institutionId)?.name ?? 'Unassigned'
  }

  async function toggleStatus(user: AdminUserRow) {
    const nextStatus: AdminUserStatus = user.status === 'Active' ? 'Inactive' : 'Active'
    setTogglingId(user.id)
    try {
      const res = await adminService.updateUserStatus({ userId: user.id, status: nextStatus })
      showNotice(`${res.data.name} is now ${nextStatus}.`)
      await loadUsers(page, limit)
    } finally {
      setTogglingId('')
    }
  }

  const addUserHref =
    roleFilter === 'instructor'
      ? '/admin/users/new?role=instructor'
      : roleFilter === 'admin' && isSuperAdmin
        ? '/admin/users/new?role=admin'
        : '/admin/users/new'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Directory</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Users &amp; Role Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add, inspect, edit, and activate or deactivate student and instructor accounts.
          </p>
        </div>

        <Link
          href={addUserHref}
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          <Plus className="size-4" /> Add User
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Users"
          value={stats.total}
          hint="Students & instructors"
          icon={<Users className="size-4" />}
        />
        <StatCard
          label="Active Accounts"
          value={stats.active}
          hint="Permitted to sign in"
          icon={<UserCheck className="size-4" />}
        />
        <StatCard
          label="Inactive Accounts"
          value={stats.inactive}
          hint="Temporarily disabled"
          icon={<UserX className="size-4" />}
        />
        <StatCard
          label="Instructors"
          value={stats.instructors}
          hint="Faculty members"
          icon={<GraduationCap className="size-4" />}
        />
      </div>

      {notice ? (
        <div
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
          role="status"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      {/* Search & Filter Toolbar */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search by name or email…"
              aria-label="Search users"
              className="pl-10"
            />
          </div>

          <div className="md:col-span-2">
            <Select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as typeof roleFilter)
                setPage(1)
              }}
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
                onChange={(e) => {
                  setInstitutionFilter(e.target.value)
                  setPage(1)
                }}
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
                onClick={() => {
                  setStatusFilter(tab)
                  setPage(1)
                }}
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

      {/* Users Table */}
      {users.length > 0 ? (
        <div className="space-y-4">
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
                          {(() => {
                            const assigned = getUserCourses(user.courseIds ?? [])
                            if (assigned.length === 0) {
                              return (
                                <span className="text-muted-foreground">None assigned</span>
                              )
                            }
                            return (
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
                            )
                          })()}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void toggleStatus(user)}
                            title={`Click to mark ${isActive ? 'Inactive' : 'Active'}`}
                            className={cn(
                              'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50',
                              isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
                            )}
                          >
                            <span
                              className={cn(
                                'size-2 rounded-full',
                                isActive ? 'bg-emerald-600' : 'bg-red-600',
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

          <PaginationBar
            page={page}
            limit={limit}
            total={total}
            totalPages={totalPages}
            limitOptions={[5, 10, 25, 50]}
            itemLabel="users"
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit)
              setPage(1)
            }}
          />
        </div>
      ) : (
        <EmptyState
          icon={<Users className="size-6" />}
          title="No matching users"
          description="Try clearing your search or changing the role and status filters."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setRoleFilter('all')
                setInstitutionFilter('all')
                setStatusFilter('all')
                setPage(1)
              }}
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
            >
              Reset Filters
            </button>
          }
        />
      )}
    </div>
  )
}
