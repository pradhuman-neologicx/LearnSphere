'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Database,
  Eye,
  FileText,
  FileUp,
  GraduationCap,
  IndianRupee,
  Layers,
  Pencil,
  PlayCircle,
  Plus,
  Search,
  Trash2,
  Video,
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
import type {
  Course,
  CourseMastersBundle,
  CourseModule,
  Lesson,
  LessonResource,
  LessonType,
} from '@/lib/api/types'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function readFilePreviewUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    if (file.size <= 1_500_000) {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result)
        } else {
          resolve(URL.createObjectURL(file))
        }
      }
      reader.onerror = () => resolve(URL.createObjectURL(file))
      reader.readAsDataURL(file)
      return
    }
    resolve(URL.createObjectURL(file))
  })
}
import { cn } from '@/lib/utils'

const THUMBNAIL_PRESETS = [
  { label: 'Design', url: '/images/course-design.png' },
  { label: 'Data & Tech', url: '/images/course-data.png' },
  { label: 'Leadership', url: '/images/course-leadership.png' },
  { label: 'Writing', url: '/images/course-writing.png' },
  { label: 'Campus', url: '/images/learn-hero.png' },
]

type CourseFormState = {
  title: string
  subtitle: string
  description: string
  category: string
  level: string
  instructorId: string
  duration: string
  isFree: boolean
  price: number
  image: string
  objectives: string[]
  modules: CourseModule[]
}

function makeDefaultForm(masters: CourseMastersBundle): CourseFormState {
  return {
    title: '',
    subtitle: '',
    description: '',
    category: masters.categories[0]?.name ?? 'Design',
    level: masters.levels[0]?.name ?? 'Beginner',
    instructorId: masters.instructors[0]?.id ?? 'inst-1',
    duration: masters.durations[0]?.name ?? '6 weeks',
    isFree: true,
    price: 0,
    image: THUMBNAIL_PRESETS[0].url,
    objectives: ['Master core concepts through structured lessons and practical exercises'],
    modules: [
      {
        id: `m-${Date.now()}`,
        title: 'Module 1 · Foundations',
        description: 'Core terminology, mindset, and guided walkthrough.',
        lessons: [
          {
            id: `l-${Date.now()}`,
            title: 'Welcome & Course Roadmap',
            duration: '08:00',
            type: 'video',
            summary: 'Introduction to course milestones and practical outcomes.',
            content: ['Welcome to the course.'],
            resources: [],
          },
        ],
      },
    ],
  }
}

export function AdminCoursesClient({
  initialCourses,
  initialMasters,
}: {
  initialCourses: Course[]
  initialMasters: CourseMastersBundle
}) {
  const [masters, setMasters] = useState<CourseMastersBundle>(initialMasters)
  const [limit, setLimit] = useState(5)
  const [page, setPage] = useState(1)
  const [courses, setCourses] = useState<Course[]>(initialCourses.slice(0, 5))
  const [total, setTotal] = useState(initialCourses.length)
  const [totalPages, setTotalPages] = useState(
    Math.max(1, Math.ceil(initialCourses.length / 5)),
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
  const [pricingFilter, setPricingFilter] = useState<'all' | 'free' | 'paid'>('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const [notice, setNotice] = useState('')
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [formState, setFormState] = useState<CourseFormState>(() =>
    makeDefaultForm(initialMasters),
  )
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const loadCourses = useCallback(
    async (targetPage: number, targetLimit: number) => {
      try {
        const res = await adminService.getCourses({
          page: targetPage,
          limit: targetLimit,
          q: query || undefined,
          category: categoryFilter,
          level: levelFilter,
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
    [query, categoryFilter, levelFilter, pricingFilter, statusFilter],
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

  function openCreateModal() {
    setEditingCourse(null)
    setFormState(makeDefaultForm(masters))
    setFormError('')
    setFormOpen(true)
  }

  function openEditModal(course: Course) {
    setViewingCourse(null)
    setEditingCourse(course)
    setFormState({
      title: course.title,
      subtitle: course.subtitle,
      description: course.description,
      category: course.category,
      level: course.level,
      instructorId: course.instructorId,
      duration: course.duration,
      isFree: course.isFree,
      price: course.price,
      image: course.image,
      objectives: course.objectives.length > 0 ? [...course.objectives] : [''],
      modules: structuredClone(course.modules),
    })
    setFormError('')
    setFormOpen(true)
  }

  async function updateStatus(courseId: string, status: Course['status']) {
    const res = await adminService.updateCourseStatus({ courseId, status })
    if (viewingCourse?.id === courseId) {
      setViewingCourse(res.data)
    }
    showNotice(`Course "${res.data.title}" status updated to ${status}.`)
    await loadCourses(page, limit)
  }

  async function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setSaving(true)

    const cleanObjectives = formState.objectives.map((o) => o.trim()).filter(Boolean)

    try {
      if (editingCourse) {
        const res = await adminService.updateCourse({
          courseId: editingCourse.id,
          ...formState,
          objectives: cleanObjectives,
        })
        showNotice(`Updated course "${res.data.title}".`)
        await loadCourses(page, limit)
      } else {
        const res = await adminService.createCourse({
          ...formState,
          objectives: cleanObjectives,
        })
        showNotice(`Created course "${res.data.title}".`)
        setPage(1)
        await loadCourses(1, limit)
      }
      setFormOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save course.')
    } finally {
      setSaving(false)
    }
  }

  function addObjective() {
    setFormState((s) => ({ ...s, objectives: [...s.objectives, ''] }))
  }

  function updateObjective(index: number, value: string) {
    setFormState((s) => ({
      ...s,
      objectives: s.objectives.map((item, idx) => (idx === index ? value : item)),
    }))
  }

  function removeObjective(index: number) {
    setFormState((s) => ({
      ...s,
      objectives: s.objectives.filter((_, idx) => idx !== index),
    }))
  }

  function addModule() {
    const num = formState.modules.length + 1
    setFormState((s) => ({
      ...s,
      modules: [
        ...s.modules,
        {
          id: `m-${Date.now()}`,
          title: `Module ${num} · New Module`,
          description: 'Module overview and hands-on lessons.',
          lessons: [
            {
              id: `l-${Date.now()}`,
              title: 'New Lesson',
              duration: '10:00',
              type: 'video',
              summary: 'Key concepts and practice exercise.',
              content: ['Lesson reading notes.'],
              resources: [],
            },
          ],
        },
      ],
    }))
  }

  function removeModule(modIdx: number) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.filter((_, idx) => idx !== modIdx),
    }))
  }

  function addLesson(modIdx: number) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, idx) =>
        idx === modIdx
          ? {
              ...mod,
              lessons: [
                ...mod.lessons,
                {
                  id: `l-${Date.now()}-${mod.lessons.length}`,
                  title: `Lesson ${mod.lessons.length + 1}`,
                  duration: '12:00',
                  type: 'video',
                  summary: 'Guided lesson summary.',
                  content: ['Lesson content notes.'],
                  resources: [],
                },
              ],
            }
          : mod,
      ),
    }))
  }

  function updateLesson(
    modIdx: number,
    lessonIdx: number,
    patch: Partial<Lesson>,
  ) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, mIdx) =>
        mIdx === modIdx
          ? {
              ...mod,
              lessons: mod.lessons.map((lesson, lIdx) =>
                lIdx === lessonIdx ? { ...lesson, ...patch } : lesson,
              ),
            }
          : mod,
      ),
    }))
  }

  async function handleLessonVideoUpload(modIdx: number, lessonIdx: number, file: File) {
    const url = await readFilePreviewUrl(file)
    updateLesson(modIdx, lessonIdx, {
      videoUrl: url,
      videoFileName: file.name,
      videoTitle: file.name.replace(/\.[^/.]+$/, ''),
    })
  }

  async function handleLessonResourcesUpload(
    modIdx: number,
    lessonIdx: number,
    files: FileList,
  ) {
    const newResources: LessonResource[] = []
    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
      const resType: LessonResource['type'] =
        ext === 'pdf'
          ? 'pdf'
          : ext === 'ppt' || ext === 'pptx'
            ? 'slides'
            : 'doc'
      const url = await readFilePreviewUrl(file)
      newResources.push({
        id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name,
        type: resType,
        size: formatFileSize(file.size),
        url,
      })
    }
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, mIdx) =>
        mIdx === modIdx
          ? {
              ...mod,
              lessons: mod.lessons.map((lesson, lIdx) =>
                lIdx === lessonIdx
                  ? { ...lesson, resources: [...lesson.resources, ...newResources] }
                  : lesson,
              ),
            }
          : mod,
      ),
    }))
  }

  function removeLessonResource(modIdx: number, lessonIdx: number, resourceId: string) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, mIdx) =>
        mIdx === modIdx
          ? {
              ...mod,
              lessons: mod.lessons.map((lesson, lIdx) =>
                lIdx === lessonIdx
                  ? {
                      ...lesson,
                      resources: lesson.resources.filter((r) => r.id !== resourceId),
                    }
                  : lesson,
              ),
            }
          : mod,
      ),
    }))
  }

  function removeLesson(modIdx: number, lessonIdx: number) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, mIdx) =>
        mIdx === modIdx
          ? { ...mod, lessons: mod.lessons.filter((_, lIdx) => lIdx !== lessonIdx) }
          : mod,
      ),
    }))
  }

  const getInstructorBio = (instructorId: string) =>
    masters.instructors.find((m) => m.id === instructorId)?.bio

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
            Create courses, configure modules &amp; objectives, and manage pricing using Master
            dropdowns.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/masters"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <Database className="size-3.5 text-primary" /> Manage Masters
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
          >
            <Plus className="size-4" /> Add Course
          </button>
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

      {/* Search & Filters (Driven by Masters) */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search course title or instructor…"
              aria-label="Search courses"
              className="pl-10"
            />
          </div>

          <div className="md:col-span-2">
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

          <div className="md:col-span-2">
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

          <div className="md:col-span-2">
            <Select
              value={pricingFilter}
              onChange={(e) => {
                setPricingFilter(e.target.value as typeof pricingFilter)
                setPage(1)
              }}
              aria-label="Filter by pricing"
              className="w-full"
            >
              <option value="all">Free &amp; Paid</option>
              <option value="free">Free Only</option>
              <option value="paid">Paid Only</option>
            </Select>
          </div>

          <div className="md:col-span-2">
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
                            <p className="truncate font-semibold text-foreground">{course.title}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {course.category} · {course.modules.length}{' '}
                              {course.modules.length === 1 ? 'module' : 'modules'} ·{' '}
                              {course.totalLessons}{' '}
                              {course.totalLessons === 1 ? 'lesson' : 'lessons'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs font-semibold text-foreground">{course.instructor}</p>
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
                            updateStatus(course.id, e.target.value as Course['status'])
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
                          <button
                            type="button"
                            onClick={() => setViewingCourse(course)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                          >
                            <Eye className="size-3.5 text-primary" /> View
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(course)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                          >
                            <Pencil className="size-3.5 text-muted-foreground" /> Edit
                          </button>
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
            limitOptions={[5, 10, 25, 50]}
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
          description="Adjust your filters or create a new course."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setCategoryFilter('all')
                setLevelFilter('all')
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

      {/* View Course Details Modal */}
      {viewingCourse ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <Card className="max-h-[90vh] w-full max-w-3xl overflow-y-auto shadow-xl">
            <div className="relative h-48 w-full overflow-hidden bg-muted">
              <Image
                src={viewingCourse.image}
                alt={viewingCourse.title}
                fill
                sizes="768px"
                className="object-cover"
              />
              <button
                type="button"
                aria-label="Close course details"
                onClick={() => setViewingCourse(null)}
                className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-card/95 text-foreground shadow-sm"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-6 p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{viewingCourse.category}</Badge>
                  <Badge variant="outline">{viewingCourse.level}</Badge>
                  <Badge variant={viewingCourse.isFree ? 'success' : 'accent'}>
                    {viewingCourse.priceLabel}
                  </Badge>
                  <StatusBadge status={viewingCourse.status} />
                </div>
                <h2 className="mt-3 text-2xl font-bold text-foreground">{viewingCourse.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{viewingCourse.subtitle}</p>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                  Course Description
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  {viewingCourse.description}
                </p>
              </div>

              {/* Instructor & Pricing Summary */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-background/60 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                    <GraduationCap className="size-4" /> Instructor Information
                  </p>
                  <p className="mt-2 text-sm font-bold text-foreground">
                    {viewingCourse.instructor}
                  </p>
                  <p className="text-xs text-muted-foreground">{viewingCourse.instructorTitle}</p>
                  {getInstructorBio(viewingCourse.instructorId) ? (
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {getInstructorBio(viewingCourse.instructorId)}
                    </p>
                  ) : null}
                </div>

                <div className="rounded-2xl border border-border bg-background/60 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                    <Clock3 className="size-4" /> Duration &amp; Pricing
                  </p>
                  <div className="mt-2 space-y-1.5 text-sm">
                    <p>
                      Duration: <strong className="text-foreground">{viewingCourse.duration}</strong>
                    </p>
                    <p>
                      Pricing:{' '}
                      <strong className="text-foreground">{viewingCourse.priceLabel}</strong>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {viewingCourse.modules.length} modules · {viewingCourse.totalLessons} lessons
                    </p>
                  </div>
                </div>
              </div>

              {/* Objectives */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                  Objectives &amp; Learning Outcomes
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {viewingCourse.objectives.map((obj) => (
                    <li
                      key={obj}
                      className="flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-xs text-foreground"
                    >
                      <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Curriculum & Modules */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                  Course Curriculum &amp; Modules
                </h3>
                <div className="mt-3 space-y-3">
                  {viewingCourse.modules.map((mod) => (
                    <div key={mod.id} className="overflow-hidden rounded-xl border border-border">
                      <div className="bg-muted/50 px-4 py-3">
                        <p className="text-sm font-bold text-foreground">{mod.title}</p>
                        <p className="text-xs text-muted-foreground">{mod.description}</p>
                      </div>
                      <div className="divide-y divide-border bg-card">
                        {mod.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                          >
                            <span className="flex items-center gap-2 font-medium text-foreground">
                              {lesson.type === 'video' ? (
                                <PlayCircle className="size-3.5 text-primary" />
                              ) : (
                                <FileText className="size-3.5 text-accent" />
                              )}
                              <span>{lesson.title}</span>
                              {lesson.resources.length > 0 ? (
                                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-primary">
                                  {lesson.resources.length} PDF/Doc
                                </span>
                              ) : null}
                            </span>
                            <span className="capitalize text-muted-foreground">
                              {lesson.type} · {lesson.duration}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                <Link
                  href={`/courses/${viewingCourse.slug}`}
                  target="_blank"
                  className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Open Public Page
                </Link>
                <button
                  type="button"
                  onClick={() => openEditModal(viewingCourse)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
                >
                  <Pencil className="size-3.5" /> Edit Course
                </button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* Add / Edit Course Modal */}
      {formOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <Card className="max-h-[92vh] w-full max-w-3xl overflow-y-auto shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  {editingCourse ? 'Update Course' : 'New Course'}
                </p>
                <h2 className="text-lg font-bold text-foreground">
                  {editingCourse ? `Edit ${editingCourse.title}` : 'Create Course'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-6 p-6">
              {/* Basic Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-title" className="mb-1.5 block text-xs font-semibold">
                    Course Title *
                  </label>
                  <Input
                    id="c-title"
                    value={formState.title}
                    onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))}
                    placeholder="Product Design Systems"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="c-sub" className="mb-1.5 block text-xs font-semibold">
                    Short Subtitle
                  </label>
                  <Input
                    id="c-sub"
                    value={formState.subtitle}
                    onChange={(e) => setFormState((s) => ({ ...s, subtitle: e.target.value }))}
                    placeholder="Design scalable components and patterns."
                  />
                </div>
              </div>

              {/* Master Dropdowns */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="c-cat" className="mb-1.5 block text-xs font-semibold">
                    Category (Master)
                  </label>
                  <Select
                    id="c-cat"
                    value={formState.category}
                    onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
                    className="w-full"
                  >
                    {masters.categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label htmlFor="c-lvl" className="mb-1.5 block text-xs font-semibold">
                    Level (Master)
                  </label>
                  <Select
                    id="c-lvl"
                    value={formState.level}
                    onChange={(e) => setFormState((s) => ({ ...s, level: e.target.value }))}
                    className="w-full"
                  >
                    {masters.levels.map((lvl) => (
                      <option key={lvl.id} value={lvl.name}>
                        {lvl.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label htmlFor="c-inst" className="mb-1.5 block text-xs font-semibold">
                    Instructor (Master)
                  </label>
                  <Select
                    id="c-inst"
                    value={formState.instructorId}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, instructorId: e.target.value }))
                    }
                    className="w-full"
                  >
                    {masters.instructors.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label htmlFor="c-dur" className="mb-1.5 block text-xs font-semibold">
                    Duration (Master)
                  </label>
                  <Select
                    id="c-dur"
                    value={formState.duration}
                    onChange={(e) => setFormState((s) => ({ ...s, duration: e.target.value }))}
                    className="w-full"
                  >
                    {masters.durations.map((dur) => (
                      <option key={dur.id} value={dur.name}>
                        {dur.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Pricing + Thumbnail */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background/60 p-4">
                  <span className="block text-xs font-semibold">Pricing</span>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFormState((s) => ({ ...s, isFree: true, price: 0 }))}
                      className={cn(
                        'rounded-full px-4 py-1.5 text-xs font-semibold',
                        formState.isFree
                          ? 'bg-emerald-600 text-white'
                          : 'border border-border bg-card text-foreground',
                      )}
                    >
                      Free Course
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((s) => ({
                          ...s,
                          isFree: false,
                          price: s.price > 0 ? s.price : 49,
                        }))
                      }
                      className={cn(
                        'rounded-full px-4 py-1.5 text-xs font-semibold',
                        !formState.isFree
                          ? 'bg-primary text-primary-foreground'
                          : 'border border-border bg-card text-foreground',
                      )}
                    >
                      Paid Course
                    </button>
                    {!formState.isFree ? (
                      <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                          ₹
                        </span>
                        <Input
                          type="number"
                          min={1}
                          value={formState.price}
                          onChange={(e) =>
                            setFormState((s) => ({ ...s, price: Number(e.target.value) || 1 }))
                          }
                          aria-label="Course price INR"
                          className="h-9 w-28 pl-7"
                        />
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-background/60 p-4">
                  <span className="block text-xs font-semibold">Course Thumbnail</span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {THUMBNAIL_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setFormState((s) => ({ ...s, image: preset.url }))}
                        className={cn(
                          'rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                          formState.image === preset.url
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground',
                        )}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="c-desc" className="mb-1.5 block text-xs font-semibold">
                  Course Description
                </label>
                <Textarea
                  id="c-desc"
                  value={formState.description}
                  onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
                  placeholder="Describe the course overview, real projects, and learner expectations…"
                  className="min-h-24"
                />
              </div>

              {/* Objectives */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">
                    Course Objectives &amp; Learning Outcomes
                  </span>
                  <button
                    type="button"
                    onClick={addObjective}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Plus className="size-3.5" /> Add Objective
                  </button>
                </div>
                <div className="space-y-2">
                  {formState.objectives.map((obj, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={obj}
                        onChange={(e) => updateObjective(idx, e.target.value)}
                        placeholder={`Learning outcome ${idx + 1}`}
                      />
                      {formState.objectives.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => removeObjective(idx)}
                          className="grid size-10 shrink-0 place-items-center rounded-xl border border-border text-muted-foreground hover:text-red-600"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              {/* Curriculum & Modules */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Course Curriculum &amp; Modules</span>
                  <button
                    type="button"
                    onClick={addModule}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Plus className="size-3.5" /> Add Module
                  </button>
                </div>

                <div className="space-y-3">
                  {formState.modules.map((mod, mIdx) => (
                    <div key={mod.id} className="rounded-2xl border border-border bg-muted/30 p-4">
                      <div className="flex items-center gap-2">
                        <Input
                          value={mod.title}
                          onChange={(e) =>
                            setFormState((s) => ({
                              ...s,
                              modules: s.modules.map((m, idx) =>
                                idx === mIdx ? { ...m, title: e.target.value } : m,
                              ),
                            }))
                          }
                          placeholder="Module title"
                          className="h-9 font-semibold"
                        />
                        {formState.modules.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => removeModule(mIdx)}
                            className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-red-600"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-3 space-y-3">
                        {mod.lessons.map((lesson, lIdx) => (
                          <div
                            key={lesson.id}
                            className="space-y-3 rounded-xl border border-border bg-card p-3.5"
                          >
                            <div className="grid gap-2 sm:grid-cols-12">
                              <Input
                                value={lesson.title}
                                onChange={(e) =>
                                  updateLesson(mIdx, lIdx, { title: e.target.value })
                                }
                                placeholder="Lesson title"
                                className="h-9 text-xs sm:col-span-6"
                              />
                              <Select
                                value={lesson.type}
                                onChange={(e) =>
                                  updateLesson(mIdx, lIdx, {
                                    type: e.target.value as LessonType,
                                  })
                                }
                                className="h-9 text-xs sm:col-span-3"
                              >
                                <option value="video">Video</option>
                                <option value="text">Text</option>
                                <option value="document">PDF / Document</option>
                              </Select>
                              <div className="flex items-center gap-1.5 sm:col-span-3">
                                <Input
                                  value={lesson.duration}
                                  onChange={(e) =>
                                    updateLesson(mIdx, lIdx, { duration: e.target.value })
                                  }
                                  placeholder="10:00"
                                  className="h-9 text-xs"
                                />
                                {mod.lessons.length > 1 ? (
                                  <button
                                    type="button"
                                    onClick={() => removeLesson(mIdx, lIdx)}
                                    className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-red-600"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                ) : null}
                              </div>
                            </div>

                            {/* Video Upload / URL (for Video Lessons) */}
                            {lesson.type === 'video' ? (
                              <div className="grid gap-2 rounded-xl bg-muted/40 p-2.5 sm:grid-cols-12">
                                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-primary/50 bg-card px-3 py-2 text-[11px] font-semibold text-primary hover:bg-muted sm:col-span-5">
                                  <Video className="size-3.5 shrink-0" />
                                  <span className="truncate">
                                    {lesson.videoFileName ?? 'Upload Video (MP4/WebM)'}
                                  </span>
                                  <input
                                    type="file"
                                    accept="video/*"
                                    className="sr-only"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0]
                                      if (file) {
                                        void handleLessonVideoUpload(mIdx, lIdx, file)
                                      }
                                    }}
                                  />
                                </label>
                                <Input
                                  value={lesson.videoUrl ?? ''}
                                  onChange={(e) =>
                                    updateLesson(mIdx, lIdx, { videoUrl: e.target.value })
                                  }
                                  placeholder="Or paste video URL (https://...)"
                                  className="h-9 text-xs sm:col-span-7"
                                />
                              </div>
                            ) : null}

                            {/* Text-Based Learning Material */}
                            <div className="space-y-2">
                              <Input
                                value={lesson.summary}
                                onChange={(e) =>
                                  updateLesson(mIdx, lIdx, { summary: e.target.value })
                                }
                                placeholder="Lesson short summary"
                                className="h-9 text-xs"
                              />
                              <Textarea
                                value={lesson.content.join('\n\n')}
                                onChange={(e) =>
                                  updateLesson(mIdx, lIdx, {
                                    content: e.target.value
                                      .split(/\n{2,}/)
                                      .map((p) => p.trim())
                                      .filter(Boolean),
                                  })
                                }
                                placeholder="Text-based learning material / lesson reading notes (separate paragraphs with a blank line)…"
                                className="min-h-18 text-xs"
                              />
                            </div>

                            {/* PDF & Document Resources Upload */}
                            <div className="space-y-2 rounded-xl bg-muted/40 p-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-foreground">
                                  PDF &amp; Document Resources ({lesson.resources.length})
                                </span>
                                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/40 bg-card px-3 py-1 text-[11px] font-semibold text-primary hover:bg-muted">
                                  <FileUp className="size-3.5" /> Upload PDF / Doc
                                  <input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                                    multiple
                                    className="sr-only"
                                    onChange={(e) => {
                                      if (e.target.files?.length) {
                                        void handleLessonResourcesUpload(
                                          mIdx,
                                          lIdx,
                                          e.target.files,
                                        )
                                        e.target.value = ''
                                      }
                                    }}
                                  />
                                </label>
                              </div>

                              {lesson.resources.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                  {lesson.resources.map((res) => (
                                    <span
                                      key={res.id}
                                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px]"
                                    >
                                      <FileText className="size-3 text-primary" />
                                      <span className="max-w-44 truncate font-medium">
                                        {res.title}
                                      </span>
                                      <span className="text-muted-foreground">({res.size})</span>
                                      <button
                                        type="button"
                                        aria-label={`Remove ${res.title}`}
                                        onClick={() =>
                                          removeLessonResource(mIdx, lIdx, res.id)
                                        }
                                        className="text-muted-foreground hover:text-red-600"
                                      >
                                        <X className="size-3" />
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addLesson(mIdx)}
                          className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-primary hover:underline"
                        >
                          <Plus className="size-3" /> Add Lesson
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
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
                  className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                >
                  {saving ? 'Saving…' : editingCourse ? 'Save Course' : 'Create Course'}
                </button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
