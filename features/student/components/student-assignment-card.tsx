'use client'

import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  MessageSquareText,
  UserRound,
} from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { API_BASE_URL, API_ENDPOINTS } from '@/lib/api/config'
import type { StudentAssignmentItem } from '@/lib/api/types'

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function FileActionLinks({
  previewUrl,
  downloadUrl,
  fileName,
  variant,
}: {
  previewUrl: string | null
  downloadUrl: string | null
  fileName?: string
  variant: 'emerald' | 'pill'
}) {
  if (!previewUrl || !downloadUrl) return null
  if (variant === 'emerald') {
    return (
      <span className="flex items-center gap-2">
        <a
          href={previewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
        >
          <ExternalLink className="size-3" /> Preview
        </a>
        <a
          href={downloadUrl}
          download={fileName}
          className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
        >
          <Download className="size-3" /> Download
        </a>
      </span>
    )
  }
  return (
    <div className="flex shrink-0 items-center gap-2">
      <a
        href={previewUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
      >
        <ExternalLink className="size-3" /> Preview
      </a>
      <a
        href={downloadUrl}
        download={fileName}
        className="inline-flex h-8 items-center gap-1 rounded-full bg-primary/10 px-3 text-xs font-semibold text-primary hover:bg-primary/20"
      >
        <Download className="size-3" /> Download
      </a>
    </div>
  )
}

function GradedSubmissionPanel({
  task,
  previewUrl,
  downloadUrl,
}: {
  task: StudentAssignmentItem
  previewUrl: string | null
  downloadUrl: string | null
}) {
  const percentage =
    task.marksAwarded !== undefined && task.maxMarks > 0
      ? Math.round((task.marksAwarded / task.maxMarks) * 100)
      : null

  return (
    <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-600 text-white">
            <Award className="size-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Result Published
            </p>
            <p className="text-[11px] text-emerald-700">
              Evaluated by {task.assignedBy}
              {task.gradedAt ? ` · ${task.gradedAt}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-700 px-4 py-1.5 text-sm font-bold text-white">
            {task.marksAwarded} / {task.maxMarks}
          </span>
          {percentage !== null ? (
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
              {percentage}%
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-white/80 p-3.5 ring-1 ring-emerald-200/80">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900">
          <MessageSquareText className="size-3.5" /> Instructor Feedback
        </span>
        <p className="mt-1 text-xs leading-relaxed text-emerald-950">
          {task.instructorFeedback}
        </p>
      </div>

      {task.submittedFileName ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-900">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <FileText className="size-3.5" />
            Submitted file: <strong className="font-mono">{task.submittedFileName}</strong>
            {task.submittedAt ? ` (${task.submittedAt})` : ''}
          </span>
          <FileActionLinks
            previewUrl={previewUrl}
            downloadUrl={downloadUrl}
            fileName={task.submittedFileName}
            variant="emerald"
          />
        </div>
      ) : null}
    </div>
  )
}

function SubmissionUploadPanel({
  task,
  pickedFile,
  note,
  submitting,
  previewUrl,
  downloadUrl,
  onFileInputRef,
  onFilePick,
  onNoteChange,
  onSubmit,
}: {
  task: StudentAssignmentItem
  pickedFile: File | null | undefined
  note: string
  submitting: boolean
  previewUrl: string | null
  downloadUrl: string | null
  onFileInputRef: (el: HTMLInputElement | null) => void
  onFilePick: (file?: File) => void
  onNoteChange: (value: string) => void
  onSubmit: () => void
}) {
  const fileLabel = pickedFile
    ? `${pickedFile.name} (${formatFileSize(pickedFile.size)})`
    : task.status === 'Submitted'
      ? 'Pick new file to replace (PDF/DOCX)'
      : 'Choose PDF, DOCX, PPT, Image or TXT'

  return (
    <div className="mt-5 space-y-3 rounded-2xl border border-border bg-muted/40 p-4">
      {task.submittedFileName ? (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-primary/20 bg-card p-3.5 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
              <CheckCircle2 className="size-3.5 shrink-0" />
              Submitted · Waiting for Instructor Review
            </p>
            <p className="mt-1 truncate font-mono text-xs text-foreground">
              {task.submittedFileName}
              {task.submittedFileSize ? ` (${formatFileSize(task.submittedFileSize)})` : ''}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Uploaded {task.submittedAt}
              {task.submissionNote ? ` · Note: "${task.submissionNote}"` : ''}
            </p>
          </div>
          <FileActionLinks
            previewUrl={previewUrl}
            downloadUrl={downloadUrl}
            fileName={task.submittedFileName}
            variant="pill"
          />
        </div>
      ) : null}

      <div className="grid gap-3 md:grid-cols-12">
        <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/50 bg-card px-4 py-2.5 text-xs font-semibold text-primary transition hover:bg-muted md:col-span-5">
          <FileUp className="size-4 shrink-0" />
          <span className="truncate">{fileLabel}</span>
          <input
            ref={onFileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.csv,.zip,.png,.jpg,.jpeg"
            className="sr-only"
            onChange={(e) => onFilePick(e.target.files?.[0])}
          />
        </label>

        <Input
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Optional note for instructor…"
          className="h-10 bg-card md:col-span-4"
        />

        <button
          type="button"
          disabled={submitting}
          onClick={onSubmit}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60 md:col-span-3"
        >
          {submitting
            ? 'Uploading…'
            : task.status === 'Submitted'
              ? 'Resubmit File'
              : 'Submit Assignment'}
          <ArrowRight className="size-3.5" />
        </button>
      </div>
      <p className="text-[11px] text-muted-foreground">
        Max file size: 10 MB. Your uploaded file is shared directly with your instructor for
        preview and grading.
      </p>
    </div>
  )
}

export function StudentAssignmentCard({
  task,
  pickedFile,
  note,
  submitting,
  lifecycle,
  onFileInputRef,
  onFilePick,
  onNoteChange,
  onSubmit,
}: {
  task: StudentAssignmentItem
  pickedFile: File | null | undefined
  note: string
  submitting: boolean
  lifecycle: React.ReactNode
  onFileInputRef: (el: HTMLInputElement | null) => void
  onFilePick: (file?: File) => void
  onNoteChange: (value: string) => void
  onSubmit: () => void
}) {
  const previewUrl = task.submittedFileId
    ? `${API_BASE_URL}${API_ENDPOINTS.student.assignmentFile(task.submittedFileId, false)}`
    : null
  const downloadUrl = task.submittedFileId
    ? `${API_BASE_URL}${API_ENDPOINTS.student.assignmentFile(task.submittedFileId, true)}`
    : null

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{task.courseTitle}</Badge>
            <StatusBadge status={task.status} />
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <UserRound className="size-3" />
              Assigned by {task.assignedBy}
            </span>
          </div>
          <h2 className="mt-2.5 text-lg font-bold text-foreground">{task.title}</h2>
        </div>
        <div className="shrink-0 text-left text-xs text-muted-foreground sm:text-right">
          <p className="inline-flex items-center gap-1 sm:justify-end">
            <CalendarDays className="size-3.5 text-primary" />
            Deadline: <strong className="text-foreground">{task.dueDate}</strong>
          </p>
          <p className="mt-0.5">
            Max marks: <strong className="text-foreground">{task.maxMarks}</strong>
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {task.instructions}
      </p>

      {lifecycle}

      {task.status === 'Graded' ? (
        <GradedSubmissionPanel
          task={task}
          previewUrl={previewUrl}
          downloadUrl={downloadUrl}
        />
      ) : (
        <SubmissionUploadPanel
          task={task}
          pickedFile={pickedFile}
          note={note}
          submitting={submitting}
          previewUrl={previewUrl}
          downloadUrl={downloadUrl}
          onFileInputRef={onFileInputRef}
          onFilePick={onFilePick}
          onNoteChange={onNoteChange}
          onSubmit={onSubmit}
        />
      )}
    </Card>
  )
}
