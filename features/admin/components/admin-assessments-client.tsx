'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  Clock3,
  Eye,
  FileCheck2,
  HelpCircle,
  Pencil,
  Plus,
  Search,
  Users,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatCard } from '@/components/shared/stat-card'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { Assessment, AssessmentAttempt, Course } from '@/lib/api/types'

export function AdminAssessmentsClient({
  initialAssessments,
  history,
  courses,
}: {
  initialAssessments: Assessment[]
  history: AssessmentAttempt[]
  courses: Course[]
}) {
  const [query, setQuery] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return initialAssessments.filter((a) => {
      const matchesQ =
        !q || `${a.title} ${a.courseTitle} ${a.assignedBy}`.toLowerCase().includes(q)
      const matchesCourse = courseFilter === 'all' || a.courseId === courseFilter
      return matchesQ && matchesCourse
    })
  }, [initialAssessments, query, courseFilter])

  const passRate = useMemo(() => {
    if (history.length === 0) return '—'
    const passed = history.filter((h) => h.passed).length
    return `${Math.round((passed / history.length) * 100)}%`
  }, [history])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Platform Assessments Oversight
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Assessments &amp; Quizzes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, preview questions, and monitor student quiz attempts across all
            courses.
          </p>
        </div>

        <Link
          href="/admin/assessments/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
        >
          <Plus className="size-4" /> Create Assessment
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Quizzes" value={initialAssessments.length} icon={<FileCheck2 className="size-4" />} />
        <StatCard
          label="Total Questions"
          value={initialAssessments.reduce((sum, a) => sum + a.questions.length, 0)}
          icon={<HelpCircle className="size-4" />}
        />
        <StatCard label="Student Attempts" value={history.length} icon={<Users className="size-4" />} />
        <StatCard label="Pass Rate" value={passRate} icon={<Award className="size-4" />} />
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-7">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search assessment title, course, or author…"
              className="pl-10"
            />
          </div>
          <div className="md:col-span-5">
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
        </div>
      </Card>

      {filtered.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((quiz) => {
            const quizAttempts = history.filter((h) => h.assessmentId === quiz.id)
            return (
              <Card key={quiz.id} className="flex flex-col justify-between p-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="outline">{quiz.courseTitle}</Badge>
                    <Badge variant="secondary">Pass {quiz.passingScore}%</Badge>
                  </div>
                  <Link
                    href={`/admin/assessments/${quiz.id}`}
                    className="block text-base font-bold text-foreground hover:text-primary"
                  >
                    {quiz.title}
                  </Link>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {quiz.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <HelpCircle className="size-3.5 text-primary" /> {quiz.questions.length}{' '}
                      questions
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3.5 text-primary" /> {quiz.durationMinutes} min
                    </span>
                    <span>
                      {quizAttempts.length} attempt{quizAttempts.length === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-4">
                  <Link
                    href={`/admin/assessments/${quiz.id}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Eye className="size-3.5 text-primary" /> View &amp; Results
                  </Link>
                  <Link
                    href={`/admin/assessments/${quiz.id}/edit`}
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
          icon={<FileCheck2 className="size-6" />}
          title="No matching assessments"
          description="Try clearing filters or create a new assessment."
        />
      )}
    </div>
  )
}
