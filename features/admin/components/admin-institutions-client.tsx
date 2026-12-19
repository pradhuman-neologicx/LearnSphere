'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Eye,
  GraduationCap,
  Pencil,
  Plus,
  Search,
  Users,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PaginationBar } from '@/components/shared/pagination-bar'
import { StatCard } from '@/components/shared/stat-card'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { adminService } from '@/lib/api/services'
import type {
  AdminUserRow,
  Course,
  Institution,
  InstitutionStatus,
} from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function AdminInstitutionsClient({
  initialInstitutions,
  initialCourses,
  initialUsers,
}: {
  initialInstitutions: Institution[]
  initialCourses: Course[]
  initialUsers: AdminUserRow[]
}) {
  const [limit, setLimit] = useState(3)
  const [page, setPage] = useState(1)
  const [institutions, setInstitutions] = useState<Institution[]>(
    initialInstitutions.slice(0, 3),
  )
  const [total, setTotal] = useState(initialInstitutions.length)
  const [totalPages, setTotalPages] = useState(
    Math.max(1, Math.ceil(initialInstitutions.length / 3)),
  )
  const [stats, setStats] = useState({
    total: initialInstitutions.length,
    active: initialInstitutions.filter((o) => o.status === 'Active').length,
    inactive: initialInstitutions.filter((o) => o.status === 'Inactive').length,
    mappedStudents: initialUsers.filter(
      (u) => u.role === 'student' && Boolean(u.institutionId) && u.status === 'Active',
    ).length,
    mappedInstructors: initialUsers.filter(
      (u) => u.role === 'instructor' && Boolean(u.institutionId) && u.status === 'Active',
    ).length,
    mappedCourses: initialCourses.filter((c) => Boolean(c.institutionId)).length,
  })
  const [query, setQuery] = useState('')
  const [planFilter, setPlanFilter] = useState<'all' | Institution['plan']>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | InstitutionStatus>('all')
  const [notice, setNotice] = useState('')
  const [togglingId, setTogglingId] = useState('')

  const loadInstitutions = useCallback(
    async (targetPage: number, targetLimit: number) => {
      try {
        const res = await adminService.getInstitutions({
          page: targetPage,
          limit: targetLimit,
          q: query || undefined,
          plan: planFilter,
          status: statusFilter,
        })
        setInstitutions(res.data.items)
        setTotal(res.data.total)
        setPage(res.data.page)
        setTotalPages(res.data.totalPages)
        setStats(res.data.stats)
      } catch {
        // Ignore transient errors
      }
    },
    [query, planFilter, statusFilter],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadInstitutions(page, limit)
    }, 120)
    return () => window.clearTimeout(timer)
  }, [loadInstitutions, page, limit])

  function showNotice(message: string) {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3200)
  }

  async function toggleStatus(org: Institution) {
    const nextStatus: InstitutionStatus = org.status === 'Active' ? 'Inactive' : 'Active'
    setTogglingId(org.id)
    try {
      const res = await adminService.updateInstitutionStatus({
        institutionId: org.id,
        status: nextStatus,
      })
      showNotice(`${res.data.name} is now ${nextStatus}.`)
      await loadInstitutions(page, limit)
    } finally {
      setTogglingId('')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Tenants</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Partner Institutions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Onboard partner campuses, manage plans, and map instructors, students, and
            courses.
          </p>
        </div>

        <Link
          href="/admin/institutions/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          <Plus className="size-4" /> Add Institution
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Institutions"
          value={stats.total}
          hint={`${stats.active} active · ${stats.inactive} inactive`}
          icon={<Building2 className="size-4" />}
        />
        <StatCard
          label="Mapped Courses"
          value={stats.mappedCourses}
          hint={`Out of ${initialCourses.length} catalog courses`}
          icon={<BookOpen className="size-4" />}
        />
        <StatCard
          label="Active Instructors"
          value={stats.mappedInstructors}
          hint="Mapped to partner campuses"
          icon={<GraduationCap className="size-4" />}
        />
        <StatCard
          label="Active Students"
          value={stats.mappedStudents}
          hint="Mapped to partner campuses"
          icon={<Users className="size-4" />}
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
              placeholder="Search by institution name, domain, or city…"
              aria-label="Search institutions"
              className="pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <Select
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value as typeof planFilter)
                setPage(1)
              }}
              aria-label="Filter by plan"
              className="w-full"
            >
              <option value="all">All Plans</option>
              <option value="Starter">Starter</option>
              <option value="Institutional">Institutional</option>
              <option value="Enterprise">Enterprise</option>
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

      {/* Institutions Grid */}
      {institutions.length > 0 ? (
        <div className="space-y-4">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {institutions.map((org) => {
              const isActive = org.status === 'Active'
              const busy = togglingId === org.id

              return (
                <Card key={org.id} className="flex flex-col p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid size-10 place-items-center rounded-xl bg-muted text-primary">
                      <Building2 className="size-5" />
                    </span>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void toggleStatus(org)}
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
                      {busy ? 'Updating…' : org.status}
                    </button>
                  </div>

                  <Link
                    href={`/admin/institutions/${org.id}`}
                    className="mt-4 text-base font-bold text-foreground hover:text-primary"
                  >
                    {org.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {org.domain}
                    {org.location ? ` · ${org.location}` : ''}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs">
                    <Badge variant="outline">{org.plan}</Badge>
                    <span className="font-semibold text-foreground">
                      {org.activeStudents} students · {org.activeInstructors} instructors ·{' '}
                      {org.activeCourses} courses
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-4">
                    <Link
                      href={`/admin/institutions/${org.id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                      <Eye className="size-3.5 text-primary" /> View
                    </Link>
                    <Link
                      href={`/admin/institutions/${org.id}/edit`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                      <Pencil className="size-3.5 text-muted-foreground" /> Edit
                    </Link>
                  </div>
                </Card>
              )
            })}
          </div>

          <PaginationBar
            page={page}
            limit={limit}
            total={total}
            totalPages={totalPages}
            limitOptions={[3, 6, 12, 24]}
            itemLabel="institutions"
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit)
              setPage(1)
            }}
          />
        </div>
      ) : (
        <EmptyState
          icon={<Building2 className="size-6" />}
          title="No matching institutions"
          description="Try clearing your search or changing the plan and status filters."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setPlanFilter('all')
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
