'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Eye,
  GraduationCap,
  Pencil,
  Plus,
  Search,
  Video,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { AdminUserRow, Course, Institution, OnlineClass } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function AdminClassesClient({
  initialClasses,
  courses,
  institutions,
  instructors,
  isSuperAdmin = true,
  scopedInstitutionName,
}: {
  initialClasses: OnlineClass[]
  courses: Course[]
  institutions: Institution[]
  instructors: AdminUserRow[]
  isSuperAdmin?: boolean
  scopedInstitutionName?: string
}) {
  const [query, setQuery] = useState('')
  const [institutionFilter, setInstitutionFilter] = useState('all')
  const [instructorFilter, setInstructorFilter] = useState('all')
  const [courseFilter, setCourseFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'completed'>('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return initialClasses.filter((cls) => {
      const matchesQ =
        !q ||
        `${cls.title} ${cls.courseTitle} ${cls.instructor} ${cls.institutionName ?? ''}`
          .toLowerCase()
          .includes(q)
      const matchesOrg =
        institutionFilter === 'all' ||
        (institutionFilter === 'unassigned'
          ? !cls.institutionId
          : cls.institutionId === institutionFilter)
      const matchesInst =
        instructorFilter === 'all' ||
        cls.instructor.toLowerCase() === instructorFilter.toLowerCase()
      const matchesCourse = courseFilter === 'all' || cls.courseId === courseFilter
      const matchesStatus = statusFilter === 'all' || cls.status === statusFilter
      return matchesQ && matchesOrg && matchesInst && matchesCourse && matchesStatus
    })
  }, [initialClasses, query, institutionFilter, instructorFilter, courseFilter, statusFilter])

  const upcomingCount = initialClasses.filter((c) => c.status === 'upcoming').length
  const completedCount = initialClasses.filter((c) => c.status === 'completed').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Live Teaching Oversight
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Online Classes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View and schedule live sessions across all institutions, instructors, and courses.
          </p>
        </div>

        <Link
          href="/admin/classes/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
        >
          <Plus className="size-4" /> Schedule Class
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Sessions"
          value={initialClasses.length}
          hint="Across all institutions"
          icon={<Video className="size-4" />}
        />
        <StatCard
          label="Upcoming"
          value={upcomingCount}
          hint="Scheduled live workshops"
          icon={<CalendarDays className="size-4" />}
        />
        <StatCard
          label="Completed"
          value={completedCount}
          hint="Past sessions"
          icon={<CheckCircle2 className="size-4" />}
        />
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-3">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search session, course, instructor…"
              className="pl-10"
            />
          </div>
          {isSuperAdmin ? (
            <div className="lg:col-span-3">
              <Select
                value={institutionFilter}
                onChange={(e) => setInstitutionFilter(e.target.value)}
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
            <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/60 px-3 text-xs font-semibold text-foreground lg:col-span-3">
              <Building2 className="size-3.5 shrink-0 text-primary" />
              <span className="truncate">{scopedInstitutionName ?? 'Your Institution'}</span>
            </div>
          )}
          <div className="lg:col-span-2">
            <Select
              value={instructorFilter}
              onChange={(e) => setInstructorFilter(e.target.value)}
              aria-label="Filter by instructor"
              className="w-full"
            >
              <option value="all">All Instructors</option>
              {instructors.map((inst) => (
                <option key={inst.id} value={inst.name}>
                  {inst.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="lg:col-span-2">
            <Select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
              className="w-full"
            >
              <option value="all">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-muted p-1 lg:col-span-2">
            {(['all', 'upcoming', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  'flex-1 rounded-lg py-2 text-[11px] font-semibold capitalize transition-colors',
                  statusFilter === tab
                    ? 'bg-card text-primary shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab === 'completed' ? 'Done' : tab}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Classes Grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((cls) => (
            <Card key={cls.id} className="flex flex-col justify-between p-5">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline">{cls.courseTitle}</Badge>
                    {cls.institutionId && cls.institutionName ? (
                      isSuperAdmin ? (
                        <Link href={`/admin/institutions/${cls.institutionId}`}>
                          <Badge variant="outline" className="gap-1 hover:bg-muted">
                            <Building2 className="size-3 text-primary" />
                            {cls.institutionName}
                          </Badge>
                        </Link>
                      ) : (
                        <Badge variant="outline" className="gap-1">
                          <Building2 className="size-3 text-primary" />
                          {cls.institutionName}
                        </Badge>
                      )
                    ) : null}
                  </div>
                  <StatusBadge status={cls.status} />
                </div>
                <Link
                  href={`/admin/classes/${cls.id}`}
                  className="block text-base font-bold text-foreground hover:text-primary"
                >
                  {cls.title}
                </Link>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {cls.description}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <GraduationCap className="size-3.5 text-primary" /> {cls.instructor}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="size-3.5 text-primary" /> {cls.dateLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 className="size-3.5 text-primary" /> {cls.timeLabel}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                <a
                  href={cls.meetingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <ExternalLink className="size-3.5" /> Meeting Link
                </a>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/classes/${cls.id}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Eye className="size-3.5 text-primary" /> View
                  </Link>
                  <Link
                    href={`/admin/classes/${cls.id}/edit`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Pencil className="size-3.5 text-muted-foreground" /> Edit
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Video className="size-6" />}
          title="No matching classes"
          description="Try clearing filters or schedule a new online class."
        />
      )}
    </div>
  )
}
