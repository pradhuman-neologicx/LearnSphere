'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  IndianRupee,
  Layers,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PaginationBar } from '@/components/shared/pagination-bar'
import { StatCard } from '@/components/shared/stat-card'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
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
  const [courses, setCourses] = useState<Course[]>(initialFiltered.slice(0, 5))
  const [total, setTotal] = useState(initialFiltered.length)
  const [totalPages, setTotalPages] = useState(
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
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
          role="status"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      {/* Search & Filters */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-3">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search course, instructor, institution…"
              aria-label="Search courses"
              className="pl-10"
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              aria-label="Filter by category"
              className="w-full"
            >
              <option value="all">All Categories</option>
              {masters.categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>

          {isSuperAdmin ? (
            <div className="lg:col-span-2">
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
            <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/60 px-3 text-xs font-semibold text-foreground lg:col-span-2">
              <Building2 className="size-3.5 shrink-0 text-primary" />
              <span className="truncate">{scopedInstitutionName ?? 'Your Institution'}</span>
            </div>
          )}

          <div className="lg:col-span-2">
            <Select
              value={levelFilter}
              onChange={(e) => {
                setLevelFilter(e.target.value)
                setPage(1)
              }}
              aria-label="Filter by level"
              className="w-full"
            >
              <option value="all">All Levels</option>
              {masters.levels.map((lvl) => (
                <option key={lvl.id} value={lvl.name}>
                  {lvl.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="lg:col-span-1">
            <Select
              value={pricingFilter}
              onChange={(e) => {
                setPricingFilter(e.target.value as typeof pricingFilter)
                setPage(1)
              }}
              aria-label="Filter by pricing"
              className="w-full"
            >
              <option value="all">All</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              aria-label="Filter by status"
              className="w-full"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="review">In Review</option>
              <option value="draft">Draft</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Courses Table + Pagination */}
      {courses.length > 0 ? (
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Course</th>
                    <th className="px-5 py-3.5 font-semibold">Instructor</th>
                    <th className="px-5 py-3.5 font-semibold">Level &amp; Duration</th>
                    <th className="px-5 py-3.5 font-semibold">Pricing</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-muted/30">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="relative h-12 w-18 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                            <Image
                              src={course.image}
                              alt={course.title}
                              fill
                              sizes="72px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/courses/${course.id}`}
                              className="truncate font-semibold text-foreground hover:text-primary"
                            >
                              {course.title}
                            </Link>
                            <p className="truncate text-xs text-muted-foreground">
                              {course.category} · {course.modules.length}{' '}
                              {course.modules.length === 1 ? 'module' : 'modules'} ·{' '}
                              {course.totalLessons}{' '}
                              {course.totalLessons === 1 ? 'lesson' : 'lessons'}
                            </p>
                            {course.institutionName ? (
                              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-primary">
                                <Building2 className="size-3 shrink-0" />
                                <span className="truncate">{course.institutionName}</span>
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs font-semibold text-foreground">
                          {course.instructor}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {course.instructorTitle}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <Badge variant="outline">{course.level}</Badge>
                        <p className="mt-1 flex items-center gap-1 text-muted-foreground">
                          <Clock3 className="size-3" /> {course.duration}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={course.isFree ? 'success' : 'secondary'}>
                          {course.priceLabel}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Select
                          value={course.status}
                          onChange={(e) =>
                            void updateStatus(course.id, e.target.value as Course['status'])
                          }
                          aria-label={`Change status for ${course.title}`}
                          className="h-8 rounded-full px-3 py-1 text-xs"
                        >
                          <option value="published">Published</option>
                          <option value="review">In Review</option>
                          <option value="draft">Draft</option>
                        </Select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/courses/${course.id}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                          >
                            <Eye className="size-3.5 text-primary" /> View
                          </Link>
                          <Link
                            href={`/admin/courses/${course.id}/edit`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                          >
                            <Pencil className="size-3.5 text-muted-foreground" /> Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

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
