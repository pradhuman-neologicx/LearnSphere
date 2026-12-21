'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BookOpen,
  CheckCircle2,
  IndianRupee,
  Layers,
  Plus,
  SlidersHorizontal,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PaginationBar } from '@/components/shared/pagination-bar'
import { StatCard } from '@/components/shared/stat-card'
import { AdminCoursesFilters } from '@/features/admin/components/admin-courses-filters'
import { AdminCoursesTable } from '@/features/admin/components/admin-courses-table'
import { adminService } from '@/lib/api/services'
import type { Course, CourseMastersBundle, Institution } from '@/lib/api/types'

export function AdminCoursesClient({
  initialCourses,
  initialMasters,
  institutions,
  initialInstitutionFilter = 'all',
  isSuperAdmin = true,
  scopedInstitutionName,
}: {
  initialCourses: Course[]
  initialMasters: CourseMastersBundle
  institutions: Institution[]
  initialInstitutionFilter?: string
  isSuperAdmin?: boolean
  scopedInstitutionName?: string
}) {
  const [masters, setMasters] = useState<CourseMastersBundle>(initialMasters)
  const initialFiltered = initialCourses.filter(
    (c) =>
      initialInstitutionFilter === 'all' ||
      (initialInstitutionFilter === 'unassigned'
        ? !c.institutionId
        : c.institutionId === initialInstitutionFilter),
  )
  const [limit, setLimit] = useState(5)
  const [page, setPage] = useState(1)
  const [courses, setCourses] = useState<Course[]>(() => initialFiltered.slice(0, 5))
  const [total, setTotal] = useState(initialFiltered.length)
  const [totalPages, setTotalPages] = useState(() =>
    Math.max(1, Math.ceil(initialFiltered.length / 5)),
  )
  const [stats, setStats] = useState({
    total: initialCourses.length,
    published: initialCourses.filter((c) => c.status === 'published').length,
    freeCount: initialCourses.filter((c) => c.isFree).length,
    paidCount: initialCourses.filter((c) => !c.isFree).length,
  })

  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [levelFilter, setLevelFilter] = useState('all')
  const [institutionFilter, setInstitutionFilter] = useState(initialInstitutionFilter)
  const [pricingFilter, setPricingFilter] = useState<'all' | 'free' | 'paid'>('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [notice, setNotice] = useState('')

  const loadCourses = useCallback(
    async (targetPage: number, targetLimit: number) => {
      try {
        const res = await adminService.getCourses({
          page: targetPage,
          limit: targetLimit,
          q: query || undefined,
          category: categoryFilter,
          level: levelFilter,
          institutionId: institutionFilter,
          pricing: pricingFilter,
          status: statusFilter,
        })
        setCourses(res.data.items)
        setTotal(res.data.total)
        setPage(res.data.page)
        setTotalPages(res.data.totalPages)
        setStats(res.data.stats)
      } catch {
        // Ignore transient fetch issues
      }
    },
    [query, categoryFilter, levelFilter, institutionFilter, pricingFilter, statusFilter],
  )

  useEffect(() => {
    adminService
      .getMastersBundle()
      .then((res) => setMasters(res.data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCourses(page, limit)
    }, 100)
    return () => window.clearTimeout(timer)
  }, [loadCourses, page, limit])

  function showNotice(msg: string) {
    setNotice(msg)
    window.setTimeout(() => setNotice(''), 3200)
  }

  async function updateStatus(courseId: string, status: Course['status']) {
    const res = await adminService.updateCourseStatus({ courseId, status })
    showNotice(`Course "${res.data.title}" status updated to ${status}.`)
    await loadCourses(page, limit)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Catalog Control
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Courses Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create courses, configure modules &amp; objectives, and manage pricing using
            Configuration options and active Instructors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isSuperAdmin ? (
            <Link
              href="/admin/configuration"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <SlidersHorizontal className="size-3.5 text-primary" /> Configuration
            </Link>
          ) : null}
          <Link
            href="/admin/courses/new"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
          >
            <Plus className="size-4" /> Add Course
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Courses"
          value={stats.total}
          hint="Across all categories"
          icon={<BookOpen className="size-4" />}
        />
        <StatCard
          label="Published"
          value={stats.published}
          hint="Visible on website"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Free Courses"
          value={stats.freeCount}
          hint="Open access programmes"
          icon={<Layers className="size-4" />}
        />
        <StatCard
          label="Paid Courses"
          value={stats.paidCount}
          hint="Premium cohorts"
          icon={<IndianRupee className="size-4" />}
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

      {/* Search & Filters */}
      <AdminCoursesFilters
        query={query}
        categoryFilter={categoryFilter}
        institutionFilter={institutionFilter}
        levelFilter={levelFilter}
        pricingFilter={pricingFilter}
        statusFilter={statusFilter}
        masters={masters}
        institutions={institutions}
        isSuperAdmin={isSuperAdmin}
        scopedInstitutionName={scopedInstitutionName}
        onQueryChange={(val) => {
          setQuery(val)
          setPage(1)
        }}
        onCategoryChange={(val) => {
          setCategoryFilter(val)
          setPage(1)
        }}
        onInstitutionChange={(val) => {
          setInstitutionFilter(val)
          setPage(1)
        }}
        onLevelChange={(val) => {
          setLevelFilter(val)
          setPage(1)
        }}
        onPricingChange={(val) => {
          setPricingFilter(val)
          setPage(1)
        }}
        onStatusChange={(val) => {
          setStatusFilter(val)
          setPage(1)
        }}
      />

      {/* Courses Table + Pagination */}
      {courses.length > 0 ? (
        <div className="space-y-4">
          <AdminCoursesTable
            courses={courses}
            onUpdateStatus={(courseId, status) => void updateStatus(courseId, status)}
          />

          <PaginationBar
            page={page}
            limit={limit}
            total={total}
            totalPages={totalPages}
            limitOptions={[5, 10, 25]}
            itemLabel="courses"
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit)
              setPage(1)
            }}
          />
        </div>
      ) : (
        <EmptyState
          icon={<BookOpen className="size-6" />}
          title="No matching courses"
          description="Try clearing filters or create a new course."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setCategoryFilter('all')
                setLevelFilter('all')
                setInstitutionFilter('all')
                setPricingFilter('all')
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
