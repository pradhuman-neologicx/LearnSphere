'use client'

import { ArrowRight, Clock3, Eye, HelpCircle } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { Assessment, AssessmentAttempt } from '@/lib/api/types'

export function StudentAssessmentCard({
  assessment,
  pastAttempt,
  onStart,
  onReview,
}: {
  assessment: Assessment
  pastAttempt?: AssessmentAttempt
  onStart: () => void
  onReview: (attempt: AssessmentAttempt) => void
}) {
  const totalPoints = (assessment.questions ?? []).reduce((sum, q) => sum + q.points, 0)

  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center justify-between gap-2">
        <Badge variant="secondary">{assessment.courseTitle}</Badge>
        {pastAttempt ? (
          <StatusBadge status={pastAttempt.passed ? 'Passed' : 'Failed'} />
        ) : (
          <Badge variant="outline">Ready</Badge>
        )}
      </div>

      <h2 className="mt-4 text-lg font-bold text-foreground">{assessment.title}</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        {assessment.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <HelpCircle className="size-3.5 text-primary" />
          {(assessment.questions ?? []).length} questions ({totalPoints} pts)
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock3 className="size-3.5 text-primary" /> {assessment.durationMinutes} min
        </span>
      </div>
      <p className="mt-1.5 text-[11px] text-muted-foreground">
        Assigned by <strong className="text-foreground">{assessment.assignedBy}</strong> · Pass{' '}
        {assessment.passingScore}%
      </p>

      {pastAttempt ? (
        <div className="mt-3 rounded-xl bg-muted/60 px-3 py-2 text-xs">
          Latest score:{' '}
          <strong className="text-foreground">
            {pastAttempt.score}/{pastAttempt.totalPoints} ({pastAttempt.percentage}%)
          </strong>
        </div>
      ) : null}

      <div className="mt-auto flex flex-col gap-2 pt-5">
        <button
          type="button"
          onClick={onStart}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {pastAttempt ? 'Retake Assessment' : 'Start Assessment'}
          <ArrowRight className="size-3.5" />
        </button>
        {pastAttempt ? (
          <button
            type="button"
            onClick={() => onReview(pastAttempt)}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <Eye className="size-3.5" />
            Review Last Attempt
          </button>
        ) : null}
      </div>
    </Card>
  )
}

export function AssessmentHistoryTable({
  assessments,
  history,
  onReview,
}: {
  assessments: Assessment[]
  history: AssessmentAttempt[]
  onReview: (quiz: Assessment, attempt: AssessmentAttempt) => void
}) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-border p-5 sm:p-6">
        <h2 className="text-base font-bold text-foreground">Assessment History</h2>
        <p className="text-xs text-muted-foreground">
          Recorded attempts, scores, and pass status across your courses
        </p>
      </div>
      {history.length === 0 ? (
        <p className="p-6 text-xs text-muted-foreground">
          No attempts recorded yet. Start any assigned quiz above to see your instant score
          history.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Assessment</th>
                <th className="px-5 py-3 font-semibold">Course</th>
                <th className="px-5 py-3 font-semibold">Submitted</th>
                <th className="px-5 py-3 font-semibold">Score</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {history.map((attempt) => {
                const quiz = assessments.find((a) => a.id === attempt.assessmentId)
                return (
                  <tr key={attempt.id} className="hover:bg-muted/30">
                    <td className="px-5 py-3.5 font-semibold text-foreground">
                      {attempt.assessmentTitle}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                      {attempt.courseTitle}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                      {attempt.submittedAt}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-foreground">
                      {attempt.score}/{attempt.totalPoints} ({attempt.percentage}%)
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={attempt.passed ? 'Passed' : 'Failed'} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {quiz ? (
                        <button
                          type="button"
                          onClick={() => onReview(quiz, attempt)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                          <Eye className="size-3.5" /> View
                        </button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
