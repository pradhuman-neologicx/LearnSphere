'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Plus,
  Users,
  Video,
} from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { instructorService } from '@/lib/api/services'
import type { InstructorOverview } from '@/lib/api/types'

export function InstructorOverviewClient({ data }: { data: InstructorOverview }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Instructor Portal
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Welcome, {data.instructor.name}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your courses, live cohort workshops, student submissions, and learner progress.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Courses"
          value={data.metrics.activeCourses}
          hint="Published in catalog"
          icon={<BookOpen className="size-4" />}
        />
        <StatCard
          label="Cohort Learners"
          value={data.metrics.totalStudents}
          hint="Active across tracks"
          icon={<Users className="size-4" />}
        />
        <StatCard
          label="Pending Reviews"
          value={data.metrics.pendingReviews}
          hint="Assignments awaiting marks"
          icon={<ClipboardCheck className="size-4" />}
        />
        <StatCard
          label="Upcoming Classes"
          value={data.metrics.upcomingSessions}
          hint="Scheduled live workshops"
          icon={<CalendarDays className="size-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">Student Progress Snapshot</h2>
            <Link
              href="/instructor/students"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View roster <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="space-y-4">
            {data.students.map((student) => (
              <div
                key={student.id}
                className="flex flex-col gap-2 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">{student.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {student.courseTitle} · Avg score {student.averageScore}%
                  </p>
                </div>
                <div className="flex w-full items-center gap-3 sm:w-48">
                  <Progress value={student.progressPercent} />
                  <span className="text-xs font-bold text-foreground">
                    {student.progressPercent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">Grading Queue</h2>
            <Link
              href="/instructor/assignments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Review all <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {data.assignments.map((item) => (
              <div key={item.id} className="rounded-xl border border-border p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.courseTitle} · Due {item.dueDate}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

export function InstructorClassesClient({ data }: { data: InstructorOverview }) {
  const [classes, setClasses] = useState(data.classes)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  async function handleSchedule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fd = new FormData(form)
    setBusy(true)
    setNotice('')
    try {
      const res = await instructorService.scheduleClass({
        courseId: String(fd.get('courseId') ?? 'c1'),
        title: String(fd.get('title') ?? ''),
        dateLabel: String(fd.get('dateLabel') ?? ''),
        timeLabel: String(fd.get('timeLabel') ?? ''),
        duration: String(fd.get('duration') ?? '60 min'),
        meetingUrl: String(fd.get('meetingUrl') ?? 'https://meet.google.com/new'),
        description: String(fd.get('description') ?? ''),
      })
      setClasses((prev) => [res.data, ...prev])
      setNotice('Live session scheduled and published to the Student Portal.')
      form.reset()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Live Teaching</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Online Classes Schedule
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="h-fit p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
            <Plus className="size-4 text-primary" /> Schedule New Class
          </h2>
          <form onSubmit={handleSchedule} className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold">Course</label>
              <Select name="courseId" className="w-full">
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Session Title</label>
              <Input name="title" placeholder="Portfolio Critique & Q&A" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Date</label>
                <Input name="dateLabel" placeholder="Dec 10, 2026" required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Time</label>
                <Input name="timeLabel" placeholder="5:00 PM – 6:00 PM" required />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Meeting URL</label>
              <Input
                name="meetingUrl"
                type="url"
                defaultValue="https://meet.google.com/new"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Description</label>
              <Textarea name="description" placeholder="Agenda for this live workshop…" />
            </div>
            {notice ? (
              <p className="rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                {notice}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-semibold text-primary-foreground"
            >
              {busy ? 'Scheduling…' : 'Publish Live Class'}
            </button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-7">
          {classes.map((cls) => (
            <Card key={cls.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="secondary">{cls.courseTitle}</Badge>
                <StatusBadge status={cls.status} />
              </div>
              <h3 className="mt-2.5 text-base font-bold text-foreground">{cls.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{cls.description}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span className="font-medium text-foreground">
                  {cls.dateLabel} · {cls.timeLabel}
                </span>
                <a
                  href={cls.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                >
                  <Video className="size-3.5" /> Host Link
                </a>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

export function InstructorAssignmentsClient({ data }: { data: InstructorOverview }) {
  const [assignments, setAssignments] = useState(data.assignments)
  const [marks, setMarks] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState('')

  async function gradeTask(assignmentId: string) {
    const score = Number(marks[assignmentId] ?? 92)
    const note = feedback[assignmentId] ?? 'Great submission—well structured and thorough.'
    const res = await instructorService.gradeAssignment({
      assignmentId,
      marksAwarded: score,
      instructorFeedback: note,
    })
    setAssignments((prev) => prev.map((a) => (a.id === assignmentId ? res.data : a)))
    setNotice(`Saved grade (${score}/100) for "${res.data.title}".`)
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Evaluation</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Assignment Grading Queue
        </h1>
      </div>

      {notice ? (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="size-4" /> {notice}
        </div>
      ) : null}

      <div className="space-y-4">
        {assignments.map((task) => (
          <Card key={task.id} className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="secondary">{task.courseTitle}</Badge>
              <StatusBadge status={task.status} />
            </div>
            <h2 className="mt-2.5 text-lg font-bold text-foreground">{task.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {task.submittedFileName
                ? `Submitted file: ${task.submittedFileName} (${task.submittedAt})`
                : 'Awaiting student submission'}
            </p>

            <div className="mt-4 grid gap-3 rounded-xl bg-muted/40 p-4 md:grid-cols-12">
              <Input
                type="number"
                min={0}
                max={task.maxMarks}
                placeholder={`Marks / ${task.maxMarks}`}
                value={marks[task.id] ?? (task.marksAwarded ? String(task.marksAwarded) : '')}
                onChange={(e) => setMarks((p) => ({ ...p, [task.id]: e.target.value }))}
                className="h-10 md:col-span-3"
              />
              <Input
                placeholder="Instructor feedback…"
                value={feedback[task.id] ?? task.instructorFeedback ?? ''}
                onChange={(e) => setFeedback((p) => ({ ...p, [task.id]: e.target.value }))}
                className="h-10 md:col-span-6"
              />
              <button
                type="button"
                onClick={() => gradeTask(task.id)}
                className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90 md:col-span-3"
              >
                {task.status === 'Graded' ? 'Update Grade' : 'Publish Grade'}
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
