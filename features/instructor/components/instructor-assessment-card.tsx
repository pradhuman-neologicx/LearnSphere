'use client'

import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  HelpCircle,
  Pencil,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type {
  Assessment,
  AssessmentAttempt,
  InstructorStudentRow,
} from '@/lib/api/types'

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function AttemptAnswerBreakdown({
  questions,
  attempt,
}: {
  questions: Assessment['questions']
  attempt: AssessmentAttempt
}) {
  return (
    <div className="mt-4 space-y-2.5 rounded-2xl border border-border bg-card p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        Answer Breakdown (Latest Attempt)
      </p>
      {questions.map((q, qIdx) => {
        const pickedIdx = attempt.answers?.[q.id]
        const isRight = pickedIdx === q.correctIndex
        return (
          <div
            key={q.id}
            className={`rounded-xl border p-3 text-xs ${
              isRight
                ? 'border-success-border bg-success-soft'
                : 'border-destructive-border bg-destructive-soft'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-foreground">
                Q{qIdx + 1}. {q.prompt}
              </p>
              <span className="inline-flex shrink-0 items-center gap-1 font-bold">
                {isRight ? (
                  <span className="inline-flex items-center gap-1 text-success-text">
                    <CheckCircle2 className="size-3.5" /> +{q.points}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-destructive-text">
                    <XCircle className="size-3.5" /> 0/{q.points}
                  </span>
                )}
              </span>
            </div>
            <p className="mt-1.5 text-muted-foreground">
              Student chose:{' '}
              <strong className="text-foreground">
                {pickedIdx !== undefined ? (q.options[pickedIdx] ?? '—') : 'No answer'}
              </strong>
              {!isRight ? (
                <>
                  {' '}
                  · Correct:{' '}
                  <strong className="text-success-text">{q.options[q.correctIndex]}</strong>
                </>
              ) : null}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export function InstructorAssessmentCard({
  quiz,
  students,
  history,
  isExpanded,
  expandedAttemptKey,
  deleting,
  onEdit,
  onDelete,
  onToggleExpand,
  onToggleAttemptKey,
}: {
  quiz: Assessment
  students: InstructorStudentRow[]
  history: AssessmentAttempt[]
  isExpanded: boolean
  expandedAttemptKey: string
  deleting: boolean
  onEdit: (quiz: Assessment) => void
  onDelete: (quiz: Assessment) => void
  onToggleExpand: () => void
  onToggleAttemptKey: (key: string) => void
}) {
  const assignedIds = quiz.assignedStudentIds ?? []
  const questions = quiz.questions ?? []
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0)
  const quizAttempts = history.filter((h) => h.assessmentId === quiz.id)

  const assignedStudents = assignedIds.map((sid) => {
    const student = students.find((s) => s.id === sid)
    const attempts = quizAttempts.filter(
      (h) =>
        h.studentId === sid ||
        (student && h.studentEmail.toLowerCase() === student.email.toLowerCase()),
    )
    return {
      id: sid,
      name: student?.name ?? sid,
      email: student?.email ?? '',
      attempts,
      latest: attempts[0] ?? null,
    }
  })

  const attemptedStudentsCount = assignedStudents.filter((s) => s.latest).length
  const passedStudentsCount = assignedStudents.filter((s) => s.latest?.passed).length

  return (
    <Card className="overflow-hidden p-0">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{quiz.courseTitle}</Badge>
              <Badge variant="outline" className="gap-1">
                <Users className="size-3" />
                {assignedIds.length} Student{assignedIds.length === 1 ? '' : 's'}
              </Badge>
              <Badge variant="default">
                {attemptedStudentsCount}/{assignedIds.length} Attempted
              </Badge>
              {passedStudentsCount > 0 ? (
                <Badge variant="success">
                  {passedStudentsCount}/{assignedIds.length} Passed
                </Badge>
              ) : null}
            </div>
            <h2 className="mt-2.5 text-lg font-bold text-foreground">{quiz.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {quiz.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <HelpCircle className="size-3.5 text-primary" />
                {questions.length} question{questions.length === 1 ? '' : 's'} ({totalPoints} pts)
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock3 className="size-3.5 text-primary" />
                {quiz.durationMinutes} min
              </span>
              <span>
                Pass threshold:{' '}
                <strong className="text-foreground">{quiz.passingScore}%</strong>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(quiz)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <Pencil className="size-3.5" />
              Edit
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => onDelete(quiz)}
              className="inline-flex h-9 items-center justify-center rounded-full border border-border bg-card px-3 text-muted-foreground hover:border-destructive-border hover:bg-destructive-soft hover:text-destructive-text disabled:opacity-50"
              title="Delete assessment"
            >
              <Trash2 className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleExpand}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary/10 px-4 text-xs font-semibold text-primary hover:bg-primary/20"
            >
              Student Results
              {isExpanded ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isExpanded ? (
        <div className="divide-y divide-border border-t border-border bg-muted/20">
          {assignedStudents.length === 0 ? (
            <p className="p-5 text-xs text-muted-foreground">
              No students assigned to this assessment yet.
            </p>
          ) : (
            assignedStudents.map((row) => {
              const rowKey = `${quiz.id}-${row.id}`
              const showAnswers = expandedAttemptKey === rowKey && Boolean(row.latest)
              return (
                <div key={rowKey} className="p-5 sm:px-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {getInitials(row.name)}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-foreground">{row.name}</p>
                          <StatusBadge
                            status={
                              row.latest
                                ? row.latest.passed
                                  ? 'Passed'
                                  : 'Failed'
                                : 'Pending'
                            }
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {row.email}
                          {row.latest
                            ? ` · ${row.attempts.length} attempt${row.attempts.length === 1 ? '' : 's'} · Latest ${row.latest.submittedAt}`
                            : ' · Has not attempted yet'}
                        </p>
                      </div>
                    </div>

                    {row.latest ? (
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold text-white ${
                            row.latest.passed ? 'bg-success' : 'bg-destructive'
                          }`}
                        >
                          {row.latest.score}/{row.latest.totalPoints} ({row.latest.percentage}%)
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleAttemptKey(showAnswers ? '' : rowKey)}
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
                        >
                          {showAnswers ? 'Hide Answers' : 'View Answers'}
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {showAnswers && row.latest ? (
                    <AttemptAnswerBreakdown questions={questions} attempt={row.latest} />
                  ) : null}
                </div>
              )
            })
          )}
        </div>
      ) : null}
    </Card>
  )
}
