'use client'

import {
  CalendarDays,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { API_BASE_URL, API_ENDPOINTS } from '@/lib/api/config'
import type { Assignment, AssignmentSubmission } from '@/lib/api/types'

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function SubmissionFileCard({
  sub,
}: {
  sub: AssignmentSubmission
}) {
  const previewUrl = sub.submittedFileId
    ? `${API_BASE_URL}${API_ENDPOINTS.student.assignmentFile(sub.submittedFileId, false)}`
    : null
  const downloadUrl = sub.submittedFileId
    ? `${API_BASE_URL}${API_ENDPOINTS.student.assignmentFile(sub.submittedFileId, true)}`
    : null

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/35 p-3.5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <FileText className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-mono text-xs font-semibold text-foreground">
            {sub.submittedFileName}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {sub.submittedFileSize ? `${formatFileSize(sub.submittedFileSize)} · ` : ''}
            Uploaded {sub.submittedAt}
          </p>
        </div>
      </div>

      {previewUrl && downloadUrl ? (
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <ExternalLink className="size-3.5" />
            Preview
          </a>
          <a
            href={downloadUrl}
            download={sub.submittedFileName}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary/10 px-3 text-xs font-semibold text-primary hover:bg-primary/20"
          >
            <Download className="size-3.5" />
            Download
          </a>
        </div>
      ) : null}
    </div>
  )
}

function SubmissionGradingForm({
  task,
  sub,
  marksValue,
  feedbackValue,
  grading,
  onMarksChange,
  onFeedbackChange,
  onGrade,
}: {
  task: Assignment
  sub: AssignmentSubmission
  marksValue: string
  feedbackValue: string
  grading: boolean
  onMarksChange: (value: string) => void
  onFeedbackChange: (value: string) => void
  onGrade: () => void
}) {
  const buttonLabel = grading
    ? 'Publishing…'
    : sub.status === 'Graded'
      ? 'Update & Publish'
      : 'Publish Grade'

  return (
    <div className="grid gap-3 rounded-xl border border-border bg-muted/40 p-4 md:grid-cols-12">
      <div className="md:col-span-3">
        <label
          htmlFor={`marks-${sub.id}`}
          className="mb-1 block text-[11px] font-semibold text-muted-foreground"
        >
          Marks (0–{task.maxMarks})
        </label>
        <Input
          id={`marks-${sub.id}`}
          type="number"
          min={0}
          max={task.maxMarks}
          step="1"
          placeholder={`e.g. ${Math.round(task.maxMarks * 0.9)}`}
          value={marksValue}
          onChange={(e) => onMarksChange(e.target.value)}
          className="h-10 bg-card"
        />
      </div>
      <div className="md:col-span-6">
        <label
          htmlFor={`feedback-${sub.id}`}
          className="mb-1 block text-[11px] font-semibold text-muted-foreground"
        >
          Instructor Feedback
        </label>
        <Input
          id={`feedback-${sub.id}`}
          placeholder="Share clear review comments & next steps…"
          value={feedbackValue}
          onChange={(e) => onFeedbackChange(e.target.value)}
          className="h-10 bg-card"
        />
      </div>
      <div className="flex items-end md:col-span-3">
        <button
          type="button"
          disabled={grading}
          onClick={onGrade}
          className="inline-flex h-10 w-full items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  )
}

function SubmissionBody({
  task,
  sub,
  isEditing,
  marksValue,
  feedbackValue,
  grading,
  onMarksChange,
  onFeedbackChange,
  onGrade,
}: {
  task: Assignment
  sub: AssignmentSubmission
  isEditing: boolean
  marksValue: string
  feedbackValue: string
  grading: boolean
  onMarksChange: (value: string) => void
  onFeedbackChange: (value: string) => void
  onGrade: () => void
}) {
  if (sub.status === 'Pending') {
    return (
      <div className="mt-3 flex items-center gap-2 rounded-xl border border-dashed border-border bg-muted/35 px-4 py-3 text-xs text-muted-foreground">
        <Clock className="size-4 shrink-0 text-warning-text" />
        <span>
          Awaiting student document upload. Grading will unlock automatically once{' '}
          <strong className="text-foreground">{sub.studentName}</strong> submits their file.
        </span>
      </div>
    )
  }

  return (
    <div className="mt-4 space-y-3">
      <SubmissionFileCard sub={sub} />

      {sub.submissionNote ? (
        <div className="rounded-xl border border-info-border bg-info-soft px-3.5 py-2.5 text-xs text-foreground">
          <span className="font-semibold text-primary">Student note: </span>
          {sub.submissionNote}
        </div>
      ) : null}

      {sub.status === 'Graded' && !isEditing ? (
        <div className="rounded-xl border border-success-border bg-success-soft p-3.5 text-xs text-success-text">
          <p className="font-bold">Published Feedback</p>
          <p className="mt-1 leading-relaxed">{sub.instructorFeedback}</p>
          {sub.gradedAt ? (
            <p className="mt-1.5 text-[11px] text-success-text">
              Published on {sub.gradedAt}
            </p>
          ) : null}
        </div>
      ) : (
        <SubmissionGradingForm
          task={task}
          sub={sub}
          marksValue={marksValue}
          feedbackValue={feedbackValue}
          grading={grading}
          onMarksChange={onMarksChange}
          onFeedbackChange={onFeedbackChange}
          onGrade={onGrade}
        />
      )}
    </div>
  )
}

export function InstructorAssignmentCard({
  task,
  activeTab,
  deleting,
  marksMap,
  feedbackMap,
  editingGradeIds,
  gradingId,
  onDelete,
  onToggleEditGrade,
  onMarksChange,
  onFeedbackChange,
  onGrade,
}: {
  task: Assignment
  activeTab: 'all' | 'Submitted' | 'Pending' | 'Graded'
  deleting: boolean
  marksMap: Record<string, string>
  feedbackMap: Record<string, string>
  editingGradeIds: Record<string, boolean>
  gradingId: string
  onDelete: (task: Assignment) => void
  onToggleEditGrade: (submissionId: string) => void
  onMarksChange: (submissionId: string, value: string) => void
  onFeedbackChange: (submissionId: string, value: string) => void
  onGrade: (task: Assignment, sub: AssignmentSubmission) => void
}) {
  const submissions = task.submissions ?? []
  const totalAssigned = submissions.length
  const submittedCount = submissions.filter(
    (s) => s.status === 'Submitted' || s.status === 'Graded',
  ).length
  const gradedCount = submissions.filter((s) => s.status === 'Graded').length
  const visibleSubmissions =
    activeTab === 'all' ? submissions : submissions.filter((s) => s.status === activeTab)

  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-border bg-muted/25 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{task.courseTitle}</Badge>
              <Badge variant="outline" className="gap-1">
                <Users className="size-3" />
                {totalAssigned} Student{totalAssigned === 1 ? '' : 's'}
              </Badge>
              <Badge variant="default">
                {submittedCount}/{totalAssigned} Submitted
              </Badge>
              {gradedCount > 0 ? (
                <Badge variant="success">
                  {gradedCount}/{totalAssigned} Graded
                </Badge>
              ) : null}
            </div>
            <h2 className="mt-2.5 text-lg font-bold text-foreground">{task.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {task.instructions}
            </p>
          </div>

          <div className="flex shrink-0 items-start gap-3">
            <div className="text-left text-xs text-muted-foreground sm:text-right">
              <p className="inline-flex items-center gap-1 sm:justify-end">
                <CalendarDays className="size-3.5 text-primary" />
                Due: <strong className="text-foreground">{task.dueDate}</strong>
              </p>
              <p className="mt-1">
                Max marks: <strong className="text-foreground">{task.maxMarks}</strong>
              </p>
              <p className="mt-1 text-[11px]">Assigned {task.createdAt}</p>
            </div>
            <button
              type="button"
              disabled={deleting}
              onClick={() => onDelete(task)}
              title="Delete assignment"
              className="rounded-lg border border-border bg-card p-2 text-muted-foreground transition hover:border-destructive-border hover:bg-destructive-soft hover:text-destructive-text disabled:opacity-50"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="divide-y divide-border">
        {visibleSubmissions.map((sub) => {
          const isEditing = Boolean(editingGradeIds[sub.id])
          const percentage =
            sub.marksAwarded !== undefined && task.maxMarks > 0
              ? Math.round((sub.marksAwarded / task.maxMarks) * 100)
              : null

          return (
            <div key={sub.id} className="p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {getInitials(sub.studentName)}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground">{sub.studentName}</p>
                      <StatusBadge status={sub.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">{sub.studentEmail}</p>
                  </div>
                </div>

                {sub.status === 'Graded' && percentage !== null ? (
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-success px-3 py-1 text-xs font-bold text-white">
                      {sub.marksAwarded} / {task.maxMarks} ({percentage}%)
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleEditGrade(sub.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      <Pencil className="size-3" />
                      {isEditing ? 'Cancel' : 'Edit Grade'}
                    </button>
                  </div>
                ) : null}
              </div>

              <SubmissionBody
                task={task}
                sub={sub}
                isEditing={isEditing}
                marksValue={
                  marksMap[sub.id] ??
                  (sub.marksAwarded !== undefined ? String(sub.marksAwarded) : '')
                }
                feedbackValue={feedbackMap[sub.id] ?? sub.instructorFeedback ?? ''}
                grading={gradingId === sub.id}
                onMarksChange={(value) => onMarksChange(sub.id, value)}
                onFeedbackChange={(value) => onFeedbackChange(sub.id, value)}
                onGrade={() => onGrade(task, sub)}
              />
            </div>
          )
        })}
      </div>
    </Card>
  )
}
