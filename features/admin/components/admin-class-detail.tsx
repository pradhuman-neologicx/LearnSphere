'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  GraduationCap,
  Pencil,
  Trash2,
} from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { adminService } from '@/lib/api/services'
import type { OnlineClass } from '@/lib/api/types'

export function AdminClassDetail({
  initialClass,
  isSuperAdmin = true,
}: {
  initialClass: OnlineClass
  isSuperAdmin?: boolean
}) {
  const router = useRouter()
  const [cls, setCls] = useState<OnlineClass>(initialClass)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  async function toggleStatus() {
    const nextStatus = cls.status === 'upcoming' ? 'completed' : 'upcoming'
    setBusy(true)
    try {
      const res = await adminService.updateClass(cls.id, { status: nextStatus })
      setCls(res.data)
      setNotice(`Marked class as ${nextStatus}.`)
      window.setTimeout(() => setNotice(''), 3000)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    setBusy(true)
    try {
      await adminService.deleteClass(cls.id)
      router.push('/admin/classes')
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          href="/admin/classes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to Online Classes
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void toggleStatus()}
            className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
          >
            {cls.status === 'upcoming' ? 'Mark Completed' : 'Reopen Class'}
          </button>
          <Link
            href={`/admin/classes/${cls.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Pencil className="size-3.5" /> Edit Class
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleDelete()}
            aria-label="Delete class"
            className="grid size-9 place-items-center rounded-full border border-destructive-border bg-destructive-soft text-destructive-text hover:bg-destructive-soft disabled:opacity-50"
          >
            <Trash2 className="size-4" />
          </button>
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

      <Card className="space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={cls.status} />
          <Badge variant="outline">{cls.duration}</Badge>
          {cls.institutionId && cls.institutionName ? (
            isSuperAdmin ? (
              <Link href={`/admin/institutions/${cls.institutionId}`}>
                <Badge variant="outline" className="gap-1 hover:bg-muted">
                  <Building2 className="size-3 text-primary" /> {cls.institutionName}
                </Badge>
              </Link>
            ) : (
              <Badge variant="outline" className="gap-1">
                <Building2 className="size-3 text-primary" /> {cls.institutionName}
              </Badge>
            )
          ) : null}
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {cls.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {cls.description}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href={`/admin/courses/${cls.courseId}`}
            className="rounded-xl border border-border bg-background/60 p-4 transition-colors hover:bg-muted/40"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <BookOpen className="size-3.5 text-primary" /> Course
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">{cls.courseTitle}</p>
          </Link>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <GraduationCap className="size-3.5 text-primary" /> Instructor
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">{cls.instructor}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <CalendarDays className="size-3.5 text-primary" /> Date
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">{cls.dateLabel}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Clock3 className="size-3.5 text-primary" /> Time
            </p>
            <p className="mt-1 text-sm font-bold text-foreground">{cls.timeLabel}</p>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <a
            href={cls.meetingUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <ExternalLink className="size-4" /> Open Live Meeting Link
          </a>
        </div>
      </Card>
    </div>
  )
}
