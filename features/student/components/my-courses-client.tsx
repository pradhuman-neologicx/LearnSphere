'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { studentService } from '@/lib/api/services'
import type { Course, CourseEnrollment } from '@/lib/api/types'
import { cn } from '@/lib/utils'

const FILTERS: Array<'All' | CourseEnrollment['status']> = [
  'All',
  'Not Started',
  'In Progress',
  'Completed',
]

export function MyCoursesClient({
  initialItems,
}: {
  initialItems: Array<{ course: Course; enrollment: CourseEnrollment }>
}) {
  const [items, setItems] = useState(initialItems)
  const [statusFilter, setStatusFilter] = useState<'All' | CourseEnrollment['status']>('All')

  useEffect(() => {
    studentService
      .getEnrolledCourses()
      .then((res) => setItems(res.data))
      .catch(() => {})
  }, [])

  const filtered = items.filter((item) =>
    statusFilter === 'All' ? true : item.enrollment.status === statusFilter,
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">My Learning</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Enrolled Courses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your lesson completion and jump back into any enrolled course.
          </p>
        </div>

        <Link
          href="/courses"
          className="inline-flex h-10 items-center gap-2 self-start rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
        >
          Browse More Courses <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setStatusFilter(filter)}
            className={cn(
              'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
              statusFilter === filter
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map(({ course, enrollment }) => (
            <Card key={course.id} className="overflow-hidden p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-28 sm:w-36">
                  <Image
                    src={course.image}
                    alt={course.title}
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-primary">{course.category}</span>
                    <StatusBadge status={enrollment.status} />
                  </div>
                  <h2 className="mt-1 text-base font-bold text-foreground">{course.title}</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Instructor: {course.instructor} · {course.totalLessons} lessons
                  </p>

                  <div className="mt-auto pt-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {enrollment.completedLessonIds.length} of {course.totalLessons} lessons
                      </span>
                      <span className="font-bold text-foreground">
                        {enrollment.progressPercent}%
                      </span>
                    </div>
                    <Progress value={enrollment.progressPercent} label={course.title} />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs">
                <span className="text-muted-foreground">
                  Last accessed: {enrollment.lastAccessedAt}
                </span>
                <Link
                  href={`/student/courses/${course.slug}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  {enrollment.status === 'Not Started'
                    ? 'Start Course'
                    : enrollment.status === 'Completed'
                      ? 'Review Course'
                      : 'Continue Learning'}
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<BookOpen className="size-6" />}
          title="No courses in this status"
          description="Try another filter tab or explore our catalog to enrol in a new programme."
          action={
            <Link
              href="/courses"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Explore Course Catalog
            </Link>
          }
        />
      )}
    </div>
  )
}
