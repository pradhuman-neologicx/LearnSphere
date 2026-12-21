'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { API_BASE_URL } from '@/lib/api/config'
import { adminService } from '@/lib/api/services'
import type { Assignment, AssignmentSubmission } from '@/lib/api/types'

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function AdminAssignmentDetail({
  initialAssignment,
}: {
  initialAssignment: Assignment
}) {
  const router = useRouter()
  const [assignment, setAssignment] = useState<Assignment>(initialAssignment)
  const [marksMap, setMarksMap] = useState<Record<string, string>>({})
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({})
  const [gradingId, setGradingId] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  )

  const subs = assignment.submissions ?? []
  const pendingCount = subs.filter((s) => s.status === 'Pending').length
  const submittedCount = subs.filter((s) => s.status === 'Submitted').length
  const gradedCount = subs.filter((s) => s.status === 'Graded').length

  async function handleGrade(sub: AssignmentSubmission) {
    setNotice(null)
    const rawMarks =
      marksMap[sub.id] ?? (sub.marksAwarded !== undefined ? String(sub.marksAwarded) : '')
    const numeric = Number(rawMarks)
    if (rawMarks.trim() === '' || Number.isNaN(numeric) || numeric < 0 || numeric > assignment.maxMarks) {
      setNotice({
        type: 'error',
        text: `Enter valid marks between 0 and ${assignment.maxMarks} for ${sub.studentName}.`,
      })
      return
    }
    const feedback =
      feedbackMap[sub.id] ??
      sub.instructorFeedback ??
      'Reviewed submission — clear effort and presentation.'

    setGradingId(sub.id)
    try {
      const res = await adminService.gradeAssignment({
        assignmentId: assignment.id,
        submissionId: sub.id,
        marksAwarded: numeric,
        instructorFeedback: feedback,
      })
      setAssignment(res.data)
      setNotice({
        type: 'success',
        text: `Published grade (${numeric}/${assignment.maxMarks}) for ${sub.studentName}.`,
      })
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to publish grade.',
      })
    } finally {
      setGradingId('')
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await adminService.deleteAssignment(assignment.id)
      router.push('/admin/assignments')
      router.refresh()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          href="/admin/assignments"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to Assignments
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/admin/assignments/${assignment.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Pencil className="size-3.5" /> Edit Assignment
          </Link>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleDelete()}
            aria-label="Delete assignment"
            className="grid size-9 place-items-center rounded-full border border-destructive-border bg-destructive-soft text-destructive-text hover:bg-destructive-soft disabled:opacity-50"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      {notice ? (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold ${
            notice.type === 'success'
              ? 'border-success-border bg-success-soft text-success-text'
              : 'border-destructive-border bg-destructive-soft text-destructive-text'
          }`}
          role="status"
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      ) : null}

      <Card className="space-y-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{assignment.courseTitle}</Badge>
          <StatusBadge status={assignment.status} />
          <Badge variant="secondary">Max {assignment.maxMarks} marks</Badge>
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {assignment.title}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3.5 text-primary" /> Due {assignment.dueDate}
            </span>
            <span>Assigned by {assignment.assignedBy}</span>
            <span>Created {assignment.createdAt}</span>
          </p>
        </div>
        <p className="rounded-xl bg-muted/50 p-4 text-sm leading-relaxed text-foreground">
          {assignment.instructions}
        </p>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Assigned Students" value={subs.length} icon={<Users className="size-4" />} />
        <StatCard label="Needs Grading" value={submittedCount} hint={`${pendingCount} awaiting upload`} icon={<FileText className="size-4" />} />
        <StatCard label="Graded" value={gradedCount} icon={<CheckCircle2 className="size-4" />} />
      </div>

      {/* Submissions & Grading */}
      <Card className="p-6">
        <h2 className="text-base font-bold text-foreground">
          Student Submissions &amp; Grading ({subs.length})
        </h2>

        <div className="mt-4 space-y-3">
          {subs.map((sub) => {
            const fileUrl = sub.submittedFileId
              ? `${API_BASE_URL}/files/assignments/${encodeURIComponent(sub.submittedFileId)}`
              : null
            return (
              <div
                key={sub.id}
                className="space-y-3 rounded-xl border border-border bg-background/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">{sub.studentName}</p>
                    <p className="text-xs text-muted-foreground">{sub.studentEmail}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {sub.status === 'Graded' && sub.marksAwarded !== undefined ? (
                      <Badge variant="success">
                        {sub.marksAwarded} / {assignment.maxMarks}
                      </Badge>
                    ) : null}
                    <StatusBadge status={sub.status} />
                  </div>
                </div>

                {sub.submittedFileName && fileUrl ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText className="size-4 shrink-0 text-primary" />
                      <span className="truncate font-semibold">{sub.submittedFileName}</span>
                      {sub.submittedFileSize ? (
                        <span className="text-muted-foreground">
                          ({formatFileSize(sub.submittedFileSize)})
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`${fileUrl}?mode=inline`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                      >
                        <ExternalLink className="size-3.5" /> Preview
                      </a>
                      <a
                        href={`${fileUrl}?mode=download`}
                        className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-primary"
                      >
                        <Download className="size-3.5" /> Download
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">No file uploaded yet.</p>
                )}

                <div className="grid gap-2 md:grid-cols-12">
                  <Input
                    type="number"
                    min={0}
                    max={assignment.maxMarks}
                    placeholder={`Marks / ${assignment.maxMarks}`}
                    value={
                      marksMap[sub.id] ??
                      (sub.marksAwarded !== undefined ? String(sub.marksAwarded) : '')
                    }
                    onChange={(e) =>
                      setMarksMap((prev) => ({ ...prev, [sub.id]: e.target.value }))
                    }
                    className="h-9 text-xs md:col-span-2"
                  />
                  <Input
                    placeholder="Instructor feedback…"
                    value={feedbackMap[sub.id] ?? sub.instructorFeedback ?? ''}
                    onChange={(e) =>
                      setFeedbackMap((prev) => ({ ...prev, [sub.id]: e.target.value }))
                    }
                    className="h-9 text-xs md:col-span-7"
                  />
                  <button
                    type="button"
                    disabled={gradingId === sub.id}
                    onClick={() => void handleGrade(sub)}
                    className="inline-flex h-9 items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 md:col-span-3"
                  >
                    {gradingId === sub.id
                      ? 'Publishing…'
                      : sub.status === 'Graded'
                        ? 'Update Grade'
                        : 'Publish Grade'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
