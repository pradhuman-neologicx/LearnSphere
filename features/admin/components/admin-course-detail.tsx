'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  GraduationCap,
  Pencil,
  PlayCircle,
} from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { adminService } from '@/lib/api/services'
import type { Course } from '@/lib/api/types'

export function AdminCourseDetail({
  initialCourse,
  instructorBio,
  isSuperAdmin = true,
}: {
  initialCourse: Course
  instructorBio?: string
  isSuperAdmin?: boolean
}) {
  const [course, setCourse] = useState<Course>(initialCourse)
  const [notice, setNotice] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)

  async function handleStatusChange(nextStatus: Course['status']) {
    setUpdatingStatus(true)
    try {
      const res = await adminService.updateCourseStatus({
        courseId: course.id,
        status: nextStatus,
      })
      setCourse(res.data)
      setNotice(`Status updated to ${nextStatus}.`)
      window.setTimeout(() => setNotice(''), 3000)
    } finally {
      setUpdatingStatus(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          href="/admin/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to Courses
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={course.status}
            disabled={updatingStatus}
            onChange={(e) => void handleStatusChange(e.target.value as Course['status'])}
            aria-label="Course publish status"
            className="h-9 rounded-full px-3.5 text-xs"
          >
            <option value="published">Published</option>
            <option value="review">In Review</option>
            <option value="draft">Draft</option>
          </Select>

          <Link
            href={`/courses/${course.slug}`}
            target="_blank"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <ExternalLink className="size-3.5 text-primary" /> Public Page
          </Link>

          <Link
            href={`/admin/courses/${course.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Pencil className="size-3.5" /> Edit Course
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

      {/* Hero Card */}
      <Card className="overflow-hidden">
        <div className="relative h-56 w-full overflow-hidden bg-muted sm:h-64">
          <Image
            src={course.image}
            alt={course.title}
            fill
            sizes="1200px"
            className="object-cover"
          />
        </div>
        <div className="space-y-4 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{course.category}</Badge>
            <Badge variant="outline">{course.level}</Badge>
            <Badge variant={course.isFree ? 'success' : 'accent'}>
              {course.priceLabel}
            </Badge>
            {course.institutionId && course.institutionName ? (
              isSuperAdmin ? (
                <Link href={`/admin/institutions/${course.institutionId}`}>
                  <Badge variant="outline" className="gap-1 hover:bg-muted">
                    <Building2 className="size-3 text-primary" />
                    {course.institutionName}
                  </Badge>
                </Link>
              ) : (
                <Badge variant="outline" className="gap-1">
                  <Building2 className="size-3 text-primary" />
                  {course.institutionName}
                </Badge>
              )
            ) : null}
            <StatusBadge status={course.status} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {course.title}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{course.subtitle}</p>
          </div>
          <p className="text-sm leading-relaxed text-foreground">{course.description}</p>
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <GraduationCap className="size-4" /> Instructor
          </p>
          <p className="mt-2.5 text-sm font-bold text-foreground">{course.instructor}</p>
          <p className="text-xs text-muted-foreground">{course.instructorTitle}</p>
          {instructorBio ? (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {instructorBio}
            </p>
          ) : null}
        </Card>

        <Card className="p-5">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Building2 className="size-4" /> Partner Institution
          </p>
          {course.institutionId && course.institutionName ? (
            <div className="mt-2.5 space-y-2">
              <p className="text-sm font-bold text-foreground">{course.institutionName}</p>
              {isSuperAdmin ? (
                <Link
                  href={`/admin/institutions/${course.institutionId}`}
                  className="inline-flex text-xs font-semibold text-primary hover:underline"
                >
                  View Institution →
                </Link>
              ) : null}
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-muted-foreground">Not mapped to an institution</p>
          )}
        </Card>

        <Card className="p-5">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Clock3 className="size-4" /> Duration &amp; Structure
          </p>
          <div className="mt-2.5 space-y-1.5 text-sm">
            <p>
              Duration: <strong className="text-foreground">{course.duration}</strong>
            </p>
            <p>
              Pricing: <strong className="text-foreground">{course.priceLabel}</strong>
            </p>
            <p className="text-xs text-muted-foreground">
              {course.modules.length} modules · {course.totalLessons} lessons
            </p>
          </div>
        </Card>
      </div>

      {/* Objectives */}
      <Card className="p-6">
        <h2 className="text-base font-bold text-foreground">
          Objectives &amp; Learning Outcomes
        </h2>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {course.objectives.map((obj) => (
            <li
              key={obj}
              className="flex items-start gap-2 rounded-xl bg-muted/50 p-3.5 text-xs text-foreground"
            >
              <Check className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{obj}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Curriculum */}
      <Card className="p-6">
        <h2 className="text-base font-bold text-foreground">
          Course Curriculum &amp; Modules
        </h2>
        <div className="mt-4 space-y-3">
          {course.modules.map((mod) => (
            <div key={mod.id} className="overflow-hidden rounded-xl border border-border">
              <div className="bg-muted/50 px-4 py-3">
                <p className="text-sm font-bold text-foreground">{mod.title}</p>
                <p className="text-xs text-muted-foreground">{mod.description}</p>
              </div>
              <div className="divide-y divide-border bg-card">
                {mod.lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-foreground">
                      {lesson.type === 'video' ? (
                        <PlayCircle className="size-4 text-primary" />
                      ) : (
                        <FileText className="size-4 text-accent" />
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
      </Card>
    </div>
  )
}
