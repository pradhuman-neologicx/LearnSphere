'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CirclePlay,
  ClipboardList,
  Flame,
  TrendingUp,
  Video,
} from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { studentService } from '@/lib/api/services'
import type { StudentDashboardSummary } from '@/lib/api/types'

export function StudentDashboardClient({
  initialData,
}: {
  initialData: StudentDashboardSummary
}) {
  const [data, setData] = useState<StudentDashboardSummary>(initialData)

  useEffect(() => {
    studentService
      .getDashboard()
      .then((res) => setData(res.data))
      .catch(() => {})
  }, [])

  const firstName = data.profile.name.split(' ')[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Student Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Resume your active lessons, review upcoming live sessions, and stay ahead on deadlines.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-xs">
          <Flame className="size-4 text-accent" />
          <span>{data.profile.streakDays}-day learning streak</span>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Enrolled Courses"
          value={data.metrics.totalEnrolled}
          hint="Active learning programmes"
          icon={<BookOpen className="size-4" />}
        />
        <StatCard
          label="In Progress"
          value={data.metrics.inProgress}
          hint="Currently underway"
          icon={<CirclePlay className="size-4" />}
        />
        <StatCard
          label="Completed"
          value={data.metrics.completed}
          hint="Certificates unlocked"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Overall Progress"
          value={`${data.metrics.overallProgress}%`}
          hint="Average across all courses"
          icon={<TrendingUp className="size-4" />}
        />
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recently Accessed Courses */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-foreground">Recently Accessed Courses</h2>
                <p className="text-xs text-muted-foreground">
                  Pick up right from your last accessed lesson
                </p>
              </div>
              <Link
                href="/student/courses"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                All courses <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="space-y-4">
              {data.recentlyAccessed.map(({ course, enrollment, lastLessonTitle }) => (
                <div
                  key={course.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-background/60 p-4 sm:flex-row sm:items-center"
                >
                  <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-32">
                    <Image
                      src={course.image}
                      alt={course.title}
                      fill
                      sizes="130px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="truncate text-sm font-bold text-foreground">{course.title}</h3>
                      <StatusBadge status={enrollment.status} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Last lesson: <span className="font-medium text-foreground">{lastLessonTitle}</span>
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <Progress value={enrollment.progressPercent} label={course.title} />
                      <span className="shrink-0 text-xs font-bold text-foreground">
                        {enrollment.progressPercent}%
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Accessed {enrollment.lastAccessedAt}</span>
                      <Link
                        href={`/student/courses/${course.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                      >
                        {enrollment.status === 'Completed' ? 'Review' : 'Resume'}
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Pending Assignments */}
          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-foreground">Pending Assignments</h2>
                <p className="text-xs text-muted-foreground">
                  Tasks awaiting your submission
                </p>
              </div>
              <Link
                href="/student/assignments"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Open assignments <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {data.pendingAssignments.length > 0 ? (
              <div className="space-y-3">
                {data.pendingAssignments.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-primary">
                        <ClipboardList className="size-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{task.title}</p>
                        <p className="text-xs text-muted-foreground">{task.courseTitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-medium text-muted-foreground">
                        Due {task.dueDate}
                      </span>
                      <StatusBadge status={task.status} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl bg-muted/60 p-4 text-xs text-muted-foreground">
                You&apos;re all caught up—no pending assignments right now.
              </p>
            )}
          </Card>
        </div>

        {/* Right Column: Streak + Upcoming Classes */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-on-abyss-border bg-gradient-to-br from-abyss-royal via-abyss-deep to-abyss p-6 text-on-abyss shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-on-abyss-muted">
                Weekly Rhythm
              </span>
              <span className="rounded-full bg-on-abyss/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
                Best: {data.profile.bestStreakDays} days
              </span>
            </div>
            <p className="mt-3 text-4xl font-bold tracking-tight">
              {data.profile.streakDays} Days
            </p>
            <p className="mt-1 text-xs text-on-abyss-muted">
              Consistent short sessions help concepts stick twice as fast.
            </p>
            <div className="mt-5 grid grid-cols-7 gap-2 text-center text-[11px]">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => {
                const active = idx < data.profile.streakDays
                return (
                  <div key={`${day}-${idx}`} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`grid size-8 place-items-center rounded-full border text-xs font-bold ${
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-on-abyss-border text-on-abyss-muted'
                      }`}
                    >
                      {active ? '✓' : ''}
                    </span>
                    <span className="text-on-abyss-muted">{day}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-foreground">Upcoming Online Classes</h2>
                <p className="text-xs text-muted-foreground">Scheduled live cohort sessions</p>
              </div>
              <Link
                href="/student/classes"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Schedule <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {data.upcomingClasses.map((cls) => (
                <div key={cls.id} className="rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-primary">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5" /> {cls.dateLabel}
                    </span>
                    <span>{cls.timeLabel}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-foreground">{cls.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {cls.courseTitle} · {cls.instructor}
                  </p>
                  <a
                    href={cls.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-muted px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <Video className="size-3.5" /> Join Meeting Link
                  </a>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
