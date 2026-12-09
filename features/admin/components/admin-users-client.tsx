'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Eye,
  GraduationCap,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PaginationBar } from '@/components/shared/pagination-bar'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { adminService } from '@/lib/api/services'
import type { AdminUserRow, AdminUserStatus, Course } from '@/lib/api/types'
import { cn } from '@/lib/utils'

type UserFormState = {
  name: string
  email: string
  phone: string
  role: 'student' | 'instructor'
  courseIds: string[]
  bio: string
}

const EMPTY_FORM: UserFormState = {
  name: '',
  email: '',
  phone: '',
  role: 'student',
  courseIds: [],
  bio: '',
}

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
}: {
  initialUsers: AdminUserRow[]
  availableCourses: Course[]
}) {
  const [limit, setLimit] = useState(5)
  const [page, setPage] = useState(1)
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers.slice(0, 5))
  const [total, setTotal] = useState(initialUsers.length)
  const [totalPages, setTotalPages] = useState(Math.max(1, Math.ceil(initialUsers.length / 5)))
  const [stats, setStats] = useState({
    total: initialUsers.length,
    active: initialUsers.filter((u) => u.status === 'Active').length,
    inactive: initialUsers.filter((u) => u.status === 'Inactive').length,
    instructors: initialUsers.filter((u) => u.role === 'instructor').length,
  })
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'instructor'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | AdminUserStatus>('all')

  const [notice, setNotice] = useState('')
  const [togglingId, setTogglingId] = useState('')

  // View Modal State
  const [viewingUser, setViewingUser] = useState<AdminUserRow | null>(null)

  // Add / Edit Modal State
  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null)
  const [formState, setFormState] = useState<UserFormState>(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const loadUsers = useCallback(
    async (targetPage: number, targetLimit: number) => {
      try {
        const res = await adminService.getUsers({
          page: targetPage,
          limit: targetLimit,
          q: query || undefined,
          role: roleFilter,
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
    [query, roleFilter, statusFilter],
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

  function openCreateModal() {
    setEditingUser(null)
    setFormState(EMPTY_FORM)
    setFormError('')
    setFormOpen(true)
  }

  function openEditModal(user: AdminUserRow) {
    setViewingUser(null)
    setEditingUser(user)
    setFormState({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      courseIds: user.courseIds ?? [],
      bio: user.bio ?? '',
    })
    setFormError('')
    setFormOpen(true)
  }

  function toggleCourseSelection(courseId: string) {
    setFormState((prev) => {
      const exists = prev.courseIds.includes(courseId)
      return {
        ...prev,
        courseIds: exists
          ? prev.courseIds.filter((id) => id !== courseId)
          : [...prev.courseIds, courseId],
      }
    })
  }

  function getUserCourses(courseIds: string[]) {
    return availableCourses.filter((c) => courseIds.includes(c.id))
  }

  async function toggleStatus(user: AdminUserRow) {
    const nextStatus: AdminUserStatus = user.status === 'Active' ? 'Inactive' : 'Active'
    setTogglingId(user.id)
    try {
      const res = await adminService.updateUserStatus({ userId: user.id, status: nextStatus })
      if (viewingUser?.id === user.id) {
        setViewingUser(res.data)
      }
      showNotice(`${res.data.name} is now ${nextStatus}.`)
      await loadUsers(page, limit)
    } finally {
      setTogglingId('')
    }
  }

  async function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setSaving(true)

    try {
      if (editingUser) {
        const res = await adminService.updateUser({
          userId: editingUser.id,
          ...formState,
        })
        showNotice(`Updated details for ${res.data.name}.`)
        await loadUsers(page, limit)
      } else {
        const res = await adminService.createUser(formState)
        showNotice(`Added ${res.data.name} (${res.data.role}).`)
        setPage(1)
        await loadUsers(1, limit)
      }
      setFormOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save user.')
    } finally {
      setSaving(false)
    }
  }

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

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          <Plus className="size-4" /> Add User
        </button>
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
          <div className="relative md:col-span-6">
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

          <div className="md:col-span-3">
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
            </Select>
          </div>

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
                            <p className="truncate font-semibold text-foreground">{user.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant="outline" className="capitalize">
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-xs text-muted-foreground">
                        {user.joinedAt}
                      </td>
                      <td className="px-5 py-4 text-xs">
                        {(() => {
                          const assigned = getUserCourses(user.courseIds ?? [])
                          if (assigned.length === 0) {
                            return <span className="text-muted-foreground">None assigned</span>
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
                          onClick={() => toggleStatus(user)}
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
                          <button
                            type="button"
                            onClick={() => setViewingUser(user)}
                            aria-label={`View ${user.name}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                          >
                            <Eye className="size-3.5 text-primary" /> View
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            aria-label={`Edit ${user.name}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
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

      {/* View User Detail Modal */}
      {viewingUser ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-user-title"
        >
          <Card className="w-full max-w-lg overflow-hidden shadow-xl">
            <div className="flex items-start justify-between border-b border-border bg-muted/40 p-6">
              <div className="flex items-center gap-3.5">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground">
                  {getInitials(viewingUser.name)}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 id="view-user-title" className="text-lg font-bold text-foreground">
                      {viewingUser.name}
                    </h2>
                    <StatusBadge status={viewingUser.status} />
                  </div>
                  <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                    {viewingUser.role} · Joined {viewingUser.joinedAt}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close user details"
                onClick={() => setViewingUser(null)}
                className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Mail className="size-3.5 text-primary" /> Email
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-foreground">
                    {viewingUser.email}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Phone className="size-3.5 text-primary" /> Phone
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {viewingUser.phone || 'Not provided'}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <GraduationCap className="size-3.5 text-primary" /> Role
                  </p>
                  <p className="mt-1 text-sm font-medium capitalize text-foreground">
                    {viewingUser.role}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <CalendarDays className="size-3.5 text-primary" /> Courses
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {viewingUser.enrolledOrAssigned}{' '}
                    {viewingUser.role === 'instructor' ? 'assigned' : 'enrolled'}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-background/60 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <BookOpen className="size-3.5 text-primary" />{' '}
                  {viewingUser.role === 'instructor'
                    ? 'Assigned Courses'
                    : 'Enrolled Courses'}
                </p>
                {getUserCourses(viewingUser.courseIds ?? []).length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {getUserCourses(viewingUser.courseIds ?? []).map((course) => (
                      <span
                        key={course.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground"
                      >
                        <span>{course.title}</span>
                        <span className="text-[10px] text-muted-foreground">
                          · {course.level}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    No courses assigned yet.
                  </p>
                )}
              </div>

              {viewingUser.bio ? (
                <div className="rounded-xl bg-muted/50 p-4">
                  <p className="text-xs font-semibold text-foreground">Notes / Bio</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {viewingUser.bio}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => toggleStatus(viewingUser)}
                  className={cn(
                    'inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors',
                    viewingUser.status === 'Active'
                      ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
                  )}
                >
                  {viewingUser.status === 'Active' ? 'Set Inactive' : 'Set Active'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(viewingUser)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    <Pencil className="size-3.5" /> Edit User
                  </button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* Add / Edit User Modal */}
      {formOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-form-title"
        >
          <Card className="max-h-[90vh] w-full max-w-xl overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between border-b border-border bg-muted/40 px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  {editingUser ? 'Update Account' : 'Create Account'}
                </p>
                <h2 id="user-form-title" className="text-lg font-bold text-foreground">
                  {editingUser ? `Edit ${editingUser.name}` : 'Add New User'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close user form"
                onClick={() => setFormOpen(false)}
                className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="u-name" className="mb-1.5 block text-xs font-semibold">
                    Full Name *
                  </label>
                  <Input
                    id="u-name"
                    value={formState.name}
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    placeholder="Priya Sharma"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="u-email" className="mb-1.5 block text-xs font-semibold">
                    Email Address *
                  </label>
                  <Input
                    id="u-email"
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                    placeholder="priya@learnsphere.edu"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="u-phone" className="mb-1.5 block text-xs font-semibold">
                    Phone Number
                  </label>
                  <Input
                    id="u-phone"
                    value={formState.phone}
                    onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
                    placeholder="+1 (555) 234-8910"
                  />
                </div>
                <div>
                  <label htmlFor="u-role" className="mb-1.5 block text-xs font-semibold">
                    Role
                  </label>
                  <Select
                    id="u-role"
                    value={formState.role}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        role: e.target.value as 'student' | 'instructor',
                      }))
                    }
                    className="w-full"
                  >
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                  </Select>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    {formState.role === 'instructor'
                      ? 'Assign Courses (Single or Multiple)'
                      : 'Enrol in Courses (Single or Multiple)'}
                  </span>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-semibold text-primary">
                      {formState.courseIds.length} selected
                    </span>
                    {formState.courseIds.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setFormState((s) => ({ ...s, courseIds: [] }))}
                        className="font-medium text-muted-foreground hover:text-foreground"
                      >
                        Clear
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="grid max-h-44 gap-2 overflow-y-auto rounded-xl border border-border bg-background/60 p-2.5 sm:grid-cols-2">
                  {availableCourses.map((course) => {
                    const selected = formState.courseIds.includes(course.id)
                    return (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() => toggleCourseSelection(course.id)}
                        className={cn(
                          'flex items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition-colors',
                          selected
                            ? 'border-primary bg-primary/8 text-foreground'
                            : 'border-border bg-card text-foreground hover:bg-muted/60',
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold">{course.title}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {course.category} · {course.level}
                          </p>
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
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="u-bio" className="mb-1.5 block text-xs font-semibold">
                  Notes / Bio
                </label>
                <Textarea
                  id="u-bio"
                  value={formState.bio}
                  onChange={(e) => setFormState((s) => ({ ...s, bio: e.target.value }))}
                  placeholder="Optional cohort notes or faculty bio…"
                  className="min-h-20"
                />
              </div>

              {formError ? (
                <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {formError}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {saving ? 'Saving…' : editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
