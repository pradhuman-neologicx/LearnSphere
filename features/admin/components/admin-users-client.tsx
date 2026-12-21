'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  CheckCircle2,
  GraduationCap,
  Plus,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PaginationBar } from '@/components/shared/pagination-bar'
import { StatCard } from '@/components/shared/stat-card'
import { AdminUsersFilters } from '@/features/admin/components/admin-users-filters'
import { AdminUsersTable } from '@/features/admin/components/admin-users-table'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, AdminUserStatus, Course, Institution } from '@/lib/api/types'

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
  const [users, setUsers] = useState<AdminUserRow[]>(() => initialFiltered.slice(0, 5))
  const [total, setTotal] = useState(initialFiltered.length)
  const [totalPages, setTotalPages] = useState(() =>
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
    const idSet = new Set(courseIds)
    return availableCourses.filter((c) => idSet.has(c.id))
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
          className="flex items-center gap-2 rounded-2xl border border-success-border bg-success-soft px-4 py-3 text-xs font-semibold text-success-text"
          role="status"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      {/* Search & Filter Toolbar */}
      <AdminUsersFilters
        query={query}
        roleFilter={roleFilter}
        institutionFilter={institutionFilter}
        statusFilter={statusFilter}
        institutions={institutions}
        isSuperAdmin={isSuperAdmin}
        scopedInstitutionName={scopedInstitutionName}
        onQueryChange={(val) => {
          setQuery(val)
          setPage(1)
        }}
        onRoleChange={(val) => {
          setRoleFilter(val)
          setPage(1)
        }}
        onInstitutionChange={(val) => {
          setInstitutionFilter(val)
          setPage(1)
        }}
        onStatusChange={(val) => {
          setStatusFilter(val)
          setPage(1)
        }}
      />

      {/* Users Table */}
      {users.length > 0 ? (
        <div className="space-y-4">
          <AdminUsersTable
            users={users}
            togglingId={togglingId}
            isSuperAdmin={isSuperAdmin}
            getUserCourses={getUserCourses}
            getInstitutionName={getInstitutionName}
            onToggleStatus={(user) => void toggleStatus(user)}
          />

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
