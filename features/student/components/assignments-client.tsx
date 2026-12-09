'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, FileUp, MessageSquareText } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { studentService } from '@/lib/api/services'
import type { Assignment } from '@/lib/api/types'

export function AssignmentsClient({ initialAssignments }: { initialAssignments: Assignment[] }) {
  const [assignments, setAssignments] = useState(initialAssignments)
  const [selectedFiles, setSelectedFiles] = useState<Record<string, string>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [submittingId, setSubmittingId] = useState('')
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    studentService
      .getAssignments()
      .then((res) => setAssignments(res.data))
      .catch(() => {})
  }, [])

  async function handleSubmit(assignment: Assignment) {
    const fileName = selectedFiles[assignment.id] || `${assignment.id}-submission.pdf`
    setSubmittingId(assignment.id)
    setFeedback('')
    try {
      const res = await studentService.submitAssignment({
        assignmentId: assignment.id,
        fileName,
        note: notes[assignment.id],
      })
      setAssignments((prev) =>
        prev.map((item) => (item.id === assignment.id ? res.data.assignment : item)),
      )
      setFeedback(`Submitted "${fileName}" for ${assignment.title}.`)
    } finally {
      setSubmittingId('')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Practical Work</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Assignments
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review instructions, upload deliverables before deadlines, and read instructor feedback.
        </p>
      </div>

      {feedback ? (
        <div
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800"
          role="status"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      ) : null}

      <div className="space-y-4">
        {assignments.map((task) => (
          <Card key={task.id} className="p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{task.courseTitle}</Badge>
                  <StatusBadge status={task.status} />
                </div>
                <h2 className="mt-2.5 text-lg font-bold text-foreground">{task.title}</h2>
              </div>
              <div className="text-left text-xs text-muted-foreground sm:text-right">
                <p>
                  Deadline: <strong className="text-foreground">{task.dueDate}</strong>
                </p>
                <p className="mt-0.5">Max marks: {task.maxMarks}</p>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {task.instructions}
            </p>

            {task.status === 'Graded' ? (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <MessageSquareText className="size-4" /> Instructor Feedback
                  </span>
                  <span className="rounded-full bg-emerald-700 px-3 py-0.5 text-xs font-bold text-white">
                    Marks: {task.marksAwarded} / {task.maxMarks}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-emerald-900">
                  {task.instructorFeedback}
                </p>
                <p className="mt-2 text-[11px] text-emerald-800">
                  Submitted file: {task.submittedFileName} ({task.submittedAt})
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3 rounded-2xl border border-border bg-muted/40 p-4">
                {task.submittedFileName ? (
                  <p className="text-xs font-medium text-foreground">
                    Latest upload: <span className="font-mono">{task.submittedFileName}</span> (
                    {task.submittedAt})
                  </p>
                ) : null}

                <div className="grid gap-3 md:grid-cols-12">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/50 bg-card px-4 py-2.5 text-xs font-semibold text-primary hover:bg-muted md:col-span-5">
                    <FileUp className="size-4" />
                    <span className="truncate">
                      {selectedFiles[task.id] ?? 'Choose PDF / DOCX file'}
                    </span>
                    <input
                      type="file"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          setSelectedFiles((prev) => ({ ...prev, [task.id]: file.name }))
                        }
                      }}
                    />
                  </label>

                  <Input
                    value={notes[task.id] ?? ''}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [task.id]: e.target.value }))
                    }
                    placeholder="Optional note for instructor…"
                    className="h-10 md:col-span-4"
                  />

                  <button
                    type="button"
                    disabled={submittingId === task.id}
                    onClick={() => handleSubmit(task)}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 md:col-span-3"
                  >
                    {submittingId === task.id
                      ? 'Submitting…'
                      : task.status === 'Submitted'
                        ? 'Resubmit File'
                        : 'Submit Assignment'}
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}
