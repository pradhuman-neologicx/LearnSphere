'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Users,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { Assignment, Course } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function AdminAssignmentsClient({
  initialAssignments,
  courses,
}: {
  initialAssignments: Assignment[]
  courses: Course[]
}) {
  const [query, setQuery] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Pending' | 'Submitted' | 'Graded'>('all')

  const stats = useMemo(() => {
    let awaiting = 0
    let needsGrading = 0
    let graded = 0
    for (const a of initialAssignments) {
      for (const s of a.submissions ?? []) {
        if (s.status === 'Pending') awaiting += 1
        else if (s.status === 'Submitted') needsGrading += 1
        else if (s.status === 'Graded') graded += 1
      }
    }
    return { awaiting, needsGrading, graded }
  }, [initialAssignments])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return initialAssignments.filter((a) => {
      const matchesQ =
        !q || `${a.title} ${a.courseTitle} ${a.assignedBy}`.toLowerCase().includes(q)
      const matchesCourse = courseFilter === 'all' || a.courseId === courseFilter
      const matchesStatus = statusFilter === 'all' || a.status === statusFilter
      return matchesQ && matchesCourse && matchesStatus
    })
  }, [initialAssignments, query, courseFilter, statusFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Platform Assignments Oversight
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Assignments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, inspect, edit, and grade assignments across all courses and students.
          </p>
        </div>

        <Link
          href="/admin/assignments/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
        >
          <Plus className="size-4" /> Create Assignment
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Assignments" value={initialAssignments.length} icon={<ClipboardCheck className="size-4" />} />
        <StatCard label="Needs Grading" value={stats.needsGrading} hint="Submitted files waiting" icon={<FileText className="size-4" />} />
        <StatCard label="Awaiting Upload" value={stats.awaiting} hint="Pending students" icon={<Users className="size-4" />} />
        <StatCard label="Graded" value={stats.graded} hint="Published results" icon={<CheckCircle2 className="size-4" />} />
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search assignment title, course, or author…"
              className="pl-10"
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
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
          <div className="flex items-center gap-1 rounded-xl bg-muted p-1 md:col-span-4">
            {(['all', 'Pending', 'Submitted', 'Graded'] as const).map((tab) => (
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
                {tab}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {filtered.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((a) => {
            const subs = a.submissions ?? []
            const submitted = subs.filter((s) => s.status !== 'Pending').length
            const graded = subs.filter((s) => s.status === 'Graded').length
            return (
              <Card key={a.id} className="flex flex-col justify-between p-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="outline">{a.courseTitle}</Badge>
                    <StatusBadge status={a.status} />
                  </div>
                  <Link
                    href={`/admin/assignments/${a.id}`}
                    className="block text-base font-bold text-foreground hover:text-primary"
                  >
                    {a.title}
                  </Link>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {a.instructions}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5 text-primary" /> Due {a.dueDate}
                    </span>
                    <span>
                      {submitted}/{subs.length} submitted · {graded} graded
                    </span>
                    <span>Max {a.maxMarks}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-4">
                  <Link
                    href={`/admin/assignments/${a.id}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Eye className="size-3.5 text-primary" /> View &amp; Grade
                  </Link>
                  <Link
                    href={`/admin/assignments/${a.id}/edit`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Pencil className="size-3.5 text-muted-foreground" /> Edit
                  </Link>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <EmptyState
          icon={<ClipboardCheck className="size-6" />}
          title="No matching assignments"
          description="Try clearing filters or create a new assignment."
        />
      )}
    </div>
  )
}
