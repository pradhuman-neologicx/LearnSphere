'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { adminService } from '@/lib/api/services'
import type {
  AdminUserRow,
  Course,
  Institution,
  InstitutionStatus,
} from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function AdminInstitutionDetail({
  initialInstitution,
  courses,
  users,
}: {
  initialInstitution: Institution
  courses: Course[]
  users: AdminUserRow[]
}) {
  const [org, setOrg] = useState<Institution>(initialInstitution)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const orgCourses = courses.filter((c) => c.institutionId === org.id)
  const orgAdmins = users.filter(
    (u) => u.role === 'admin' && u.institutionId === org.id,
  )
  const orgInstructors = users.filter(
    (u) => u.role === 'instructor' && u.institutionId === org.id,
  )
  const orgStudents = users.filter(
    (u) => u.role === 'student' && u.institutionId === org.id,
  )

  async function toggleStatus() {
    const nextStatus: InstitutionStatus = org.status === 'Active' ? 'Inactive' : 'Active'
    setBusy(true)
    try {
      const res = await adminService.updateInstitutionStatus({
        institutionId: org.id,
        status: nextStatus,
      })
      setOrg(res.data)
      setNotice(`${res.data.name} is now ${nextStatus}.`)
      window.setTimeout(() => setNotice(''), 3000)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          href="/admin/institutions"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to Institutions
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void toggleStatus()}
            className={cn(
              'inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold transition-colors disabled:opacity-50',
              org.status === 'Active'
                ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
            )}
          >
            {busy
              ? 'Updating…'
              : org.status === 'Active'
                ? 'Set Inactive'
                : 'Set Active'}
          </button>

          <Link
            href={`/admin/institutions/${org.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Pencil className="size-3.5" /> Edit Institution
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

      {/* Header Card */}
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <Building2 className="size-7" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {org.name}
                </h1>
                <StatusBadge status={org.status} />
                <Badge variant="outline">{org.plan} Plan</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {org.domain} · Partner since {org.joinedAt}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Globe className="size-3.5 text-primary" /> Domain
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">{org.domain}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <MapPin className="size-3.5 text-primary" /> Location
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {org.location || 'Not specified'}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Mail className="size-3.5 text-primary" /> Contact Email
            </p>
            <p className="mt-1 truncate text-sm font-medium text-foreground">
              {org.contactEmail || 'Not provided'}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Phone className="size-3.5 text-primary" /> Phone
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {org.contactPhone || 'Not provided'}
            </p>
          </div>
        </div>

        {org.notes ? (
          <div className="mt-4 rounded-xl bg-muted/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <CalendarDays className="size-3.5 text-primary" /> Partnership Notes
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{org.notes}</p>
          </div>
        ) : null}
      </Card>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Active Instructors"
          value={org.activeInstructors}
          hint={`${orgInstructors.length} total mapped`}
          icon={<GraduationCap className="size-4" />}
        />
        <StatCard
          label="Active Students"
          value={org.activeStudents}
          hint={`${orgStudents.length} total mapped`}
          icon={<Users className="size-4" />}
        />
        <StatCard
          label="Mapped Courses"
          value={org.activeCourses}
          hint="Assigned to this campus"
          icon={<BookOpen className="size-4" />}
        />
      </div>

      {/* Mapped Courses */}
      <Card className="p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
            <BookOpen className="size-4 text-primary" /> Mapped Courses ({orgCourses.length})
          </h2>
          <Link
            href={`/admin/courses?institution=${org.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            View in Courses <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {orgCourses.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {orgCourses.map((course) => (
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
                  {course.instructor} · {course.duration}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            No courses mapped yet. Click Edit Institution to assign courses.
          </p>
        )}
      </Card>

      {/* Mapped Instructors & Students */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <GraduationCap className="size-4 text-primary" /> Instructors (
              {orgInstructors.length})
            </h2>
            <Link
              href={`/admin/users?role=instructor&institution=${org.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Open List <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {orgInstructors.length > 0 ? (
            <div className="mt-4 divide-y divide-border rounded-xl border border-border">
              {orgInstructors.map((inst) => (
                <Link
                  key={inst.id}
                  href={`/admin/users/${inst.id}`}
                  className="flex items-center justify-between gap-3 p-3.5 text-xs transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{inst.name}</p>
                    <p className="truncate text-muted-foreground">{inst.email}</p>
                  </div>
                  <StatusBadge status={inst.status} />
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">No instructors mapped yet.</p>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <Users className="size-4 text-primary" /> Students ({orgStudents.length})
            </h2>
            <Link
              href={`/admin/users?role=student&institution=${org.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Open List <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {orgStudents.length > 0 ? (
            <div className="mt-4 divide-y divide-border rounded-xl border border-border">
              {orgStudents.map((student) => (
                <Link
                  key={student.id}
                  href={`/admin/users/${student.id}`}
                  className="flex items-center justify-between gap-3 p-3.5 text-xs transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{student.name}</p>
                    <p className="truncate text-muted-foreground">{student.email}</p>
                  </div>
                  <StatusBadge status={student.status} />
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">No students mapped yet.</p>
          )}
        </Card>
      </div>

      {/* Institution Admins (Super Admin managed) */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <ShieldCheck className="size-4 text-primary" /> Institution Admins (
              {orgAdmins.length})
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Scoped admins who can manage only {org.name}&apos;s users, courses, classes,
              assignments, assessments, and certificates.
            </p>
          </div>
          <Link
            href={`/admin/users/new?role=admin&institution=${org.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            + Create Institution Admin
          </Link>
        </div>
        {orgAdmins.length > 0 ? (
          <div className="mt-4 divide-y divide-border rounded-xl border border-border">
            {orgAdmins.map((admin) => (
              <Link
                key={admin.id}
                href={`/admin/users/${admin.id}`}
                className="flex items-center justify-between gap-3 p-3.5 text-xs transition-colors hover:bg-muted/40"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{admin.name}</p>
                  <p className="truncate text-muted-foreground">{admin.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">Admin</Badge>
                  <StatusBadge status={admin.status} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            No institution admin assigned yet. Click &ldquo;+ Create Institution Admin&rdquo; to
            provision one.
          </p>
        )}
      </Card>
    </div>
  )
}
