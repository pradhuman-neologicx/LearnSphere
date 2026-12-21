'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock3,
  HelpCircle,
  Pencil,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { adminService } from '@/lib/api/services'
import type { Assessment, AssessmentAttempt } from '@/lib/api/types'

export function AdminAssessmentDetail({
  assessment,
  attempts,
}: {
  assessment: Assessment
  attempts: AssessmentAttempt[]
}) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)

  const avgScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
      : 0

  async function handleDelete() {
    setDeleting(true)
    try {
      await adminService.deleteAssessment(assessment.id)
      router.push('/admin/assessments')
      router.refresh()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          href="/admin/assessments"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Back to Assessments
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/admin/assessments/${assessment.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Pencil className="size-3.5" /> Edit Assessment
          </Link>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleDelete()}
            aria-label="Delete assessment"
            className="grid size-9 place-items-center rounded-full border border-destructive-border bg-destructive-soft text-destructive-text hover:bg-destructive-soft disabled:opacity-50"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      <Card className="space-y-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{assessment.courseTitle}</Badge>
          <Badge variant="secondary">{assessment.durationMinutes} min</Badge>
          <Badge variant="outline">Pass {assessment.passingScore}%</Badge>
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {assessment.title}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{assessment.description}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Assigned by {assessment.assignedBy} · Created {assessment.createdAt}
          </p>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Questions" value={assessment.questions.length} icon={<HelpCircle className="size-4" />} />
        <StatCard label="Assigned Students" value={assessment.assignedStudentIds.length} icon={<Users className="size-4" />} />
        <StatCard label="Attempts" value={attempts.length} icon={<Clock3 className="size-4" />} />
        <StatCard label="Average Score" value={attempts.length ? `${avgScore}%` : '—'} icon={<Award className="size-4" />} />
      </div>

      {/* Questions Preview */}
      <Card className="p-6">
        <h2 className="text-base font-bold text-foreground">
          Question Bank ({assessment.questions.length})
        </h2>
        <div className="mt-4 space-y-3">
          {assessment.questions.map((q, idx) => (
            <div
              key={q.id}
              className="space-y-2.5 rounded-xl border border-border bg-background/50 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-foreground">
                  {idx + 1}. {q.prompt}
                </p>
                <Badge variant="outline">
                  {q.type === 'true-false' ? 'True / False' : 'MCQ'} · {q.points} pts
                </Badge>
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const correct = q.correctIndex === optIdx
                  return (
                    <div
                      key={optIdx}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                        correct
                          ? 'border-success-border bg-success-soft font-semibold text-success-text'
                          : 'border-border bg-card text-muted-foreground'
                      }`}
                    >
                      {correct ? <CheckCircle2 className="size-3.5 shrink-0" /> : null}
                      <span>{opt}</span>
                    </div>
                  )
                })}
              </div>
              {q.explanation ? (
                <p className="text-xs text-muted-foreground">
                  <strong className="text-foreground">Explanation:</strong> {q.explanation}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </Card>

      {/* Attempts */}
      <Card className="p-6">
        <h2 className="text-base font-bold text-foreground">
          Student Attempts ({attempts.length})
        </h2>
        {attempts.length > 0 ? (
          <div className="mt-4 space-y-3">
            {attempts.map((att) => (
              <div
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/50 p-4"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">{att.studentName}</p>
                  <p className="text-xs text-muted-foreground">
                    {att.studentEmail} · Submitted {att.submittedAt}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-foreground">
                    {att.score}/{att.totalPoints} ({att.percentage}%)
                  </span>
                  {att.passed ? (
                    <Badge variant="success" className="gap-1">
                      <CheckCircle2 className="size-3" /> Passed
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="gap-1">
                      <XCircle className="size-3" /> Below Pass
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            No student attempts recorded yet.
          </p>
        )}
      </Card>
    </div>
  )
}
