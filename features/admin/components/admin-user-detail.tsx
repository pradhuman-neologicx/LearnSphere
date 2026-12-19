'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Mail,
  Pencil,
  Phone,
} from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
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

export function AdminUserDetail({
  initialUser,
  courses,
  institution,
  isSuperAdmin = true,
}: {
  initialUser: AdminUserRow
  courses: Course[]
  institution?: Institution
  isSuperAdmin?: boolean
}) {
  const [user, setUser] = useState<AdminUserRow>(initialUser)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const userCourses = courses.filter((c) => user.courseIds.includes(c.id))

  async function toggleStatus() {
    const nextStatus: AdminUserStatus = user.status === 'Active' ? 'Inactive' : 'Active'
    setBusy(true)
    try {
      const res = await adminService.updateUserStatus({ userId: user.id, status: nextStatus })
      setUser(res.data)
      setNotice(`${res.data.name} is now ${nextStatus}.`)
      window.setTimeout(() => setNotice(''), 3000)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to Users &amp; Roles
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void toggleStatus()}
            className={cn(
              'inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold transition-colors disabled:opacity-50',
              user.status === 'Active'
                ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
            )}
          >
            {busy
              ? 'Updating…'
              : user.status === 'Active'
                ? 'Set Inactive'
                : 'Set Active'}
          </button>

          <Link
            href={`/admin/users/${user.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Pencil className="size-3.5" /> Edit User
          </Link>
        </div>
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

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground">
            {getInitials(user.name)}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {user.name}
              </h1>
              <StatusBadge status={user.status} />
              <Badge
                variant={user.role === 'admin' ? 'default' : 'outline'}
                className="capitalize"
              >
                {user.role === 'admin' ? 'Admin' : user.role}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {user.email} · Joined {user.joinedAt}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Mail className="size-3.5 text-primary" /> Email
            </p>
            <p className="mt-1 truncate text-sm font-medium text-foreground">{user.email}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Phone className="size-3.5 text-primary" /> Phone
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {user.phone || 'Not provided'}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <GraduationCap className="size-3.5 text-primary" /> Role
            </p>
            <p className="mt-1 text-sm font-medium capitalize text-foreground">{user.role}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <CalendarDays className="size-3.5 text-primary" /> Courses
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {user.role === 'admin'
                ? 'Scoped Admin'
                : `${userCourses.length} ${user.role === 'instructor' ? 'assigned' : 'enrolled'}`}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-border bg-background/60 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Building2 className="size-3.5 text-primary" /> Partner Institution
          </p>
          {institution ? (
            isSuperAdmin ? (
              <Link
                href={`/admin/institutions/${institution.id}`}
                className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                {institution.name} ({institution.status}) →
              </Link>
            ) : (
              <p className="mt-1.5 text-sm font-semibold text-foreground">
                {institution.name} ({institution.status})
              </p>
            )
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">Unassigned / Independent</p>
          )}
        </div>

        {user.bio ? (
          <div className="mt-4 rounded-xl bg-muted/50 p-4">
            <p className="text-xs font-semibold text-foreground">Notes / Bio</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{user.bio}</p>
          </div>
        ) : null}
      </Card>

      {user.role === 'admin' ? (
        <Card className="p-6">
          <h2 className="text-base font-bold text-foreground">Institution Admin Scope</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            Manages all students, instructors, courses, online classes, assignments,
            assessments, and certificates inside{' '}
            <strong className="text-foreground">
              {institution?.name ?? 'their assigned institution'}
            </strong>
            . Access to Institutions, Configuration, and Settings &amp; API is restricted to
            Super Admin.
          </p>
          <p className="mt-3 rounded-xl bg-muted/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
            Sign in URL: <code className="font-mono text-foreground">/admin/login</code> ·
            Email: <code className="font-mono text-foreground">{user.email}</code> · Demo
            password: <code className="font-mono text-foreground">learnsphere-admin</code>
          </p>
        </Card>
      ) : (
        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
            <BookOpen className="size-4 text-primary" />{' '}
            {user.role === 'instructor' ? 'Assigned Courses' : 'Enrolled Courses'} (
            {userCourses.length})
          </h2>

          {userCourses.length > 0 ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {userCourses.map((course) => (
                <Link
                  key={course.id}
                  href={`/admin/courses/${course.id}`}
                  className="rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline">{course.level}</Badge>
                    <StatusBadge status={course.status} />
                  </div>
                  <p className="mt-2.5 text-sm font-bold text-foreground">{course.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {course.category} · {course.duration}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">No courses assigned yet.</p>
          )}
        </Card>
      )}
    </div>
  )
}
