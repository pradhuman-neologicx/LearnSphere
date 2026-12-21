'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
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
  Users,
} from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { InstitutionMappingsPanel } from '@/features/admin/components/institution-mappings-panel'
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
                ? 'border-destructive-border bg-destructive-soft text-destructive-text hover:bg-destructive-soft'
                : 'border-success-border bg-success-soft text-success-text hover:bg-success-soft',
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
          className="flex items-center gap-2 rounded-2xl border border-success-border bg-success-soft px-4 py-3 text-xs font-semibold text-success-text"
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

      <InstitutionMappingsPanel
        org={org}
        orgCourses={orgCourses}
        orgInstructors={orgInstructors}
        orgStudents={orgStudents}
        orgAdmins={orgAdmins}
      />
    </div>
  )
}
