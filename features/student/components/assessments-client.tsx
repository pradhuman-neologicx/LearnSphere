'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, Clock3, HelpCircle, RotateCcw, XCircle } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { studentService } from '@/lib/api/services'
import type { Assessment, AssessmentAttempt } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function AssessmentsClient({
  initialAssessments,
  initialHistory,
}: {
  initialAssessments: Assessment[]
  initialHistory: AssessmentAttempt[]
}) {
  const [assessments, setAssessments] = useState(initialAssessments)
  const [history, setHistory] = useState(initialHistory)
  const [activeQuiz, setActiveQuiz] = useState<Assessment | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [latestResult, setLatestResult] = useState<AssessmentAttempt | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    studentService
      .getAssessments()
      .then((res) => {
        setAssessments(res.data.assessments)
        setHistory(res.data.history)
      })
      .catch(() => {})
  }, [])

  function startQuiz(assessment: Assessment) {
    setActiveQuiz(assessment)
    setAnswers({})
    setLatestResult(null)
  }

  async function submitQuiz() {
    if (!activeQuiz) return
    setSubmitting(true)
    try {
      const res = await studentService.submitAssessment({
        assessmentId: activeQuiz.id,
        answers,
      })
      setLatestResult(res.data.attempt)
      setHistory((prev) => [res.data.attempt, ...prev])
    } finally {
      setSubmitting(false)
    }
  }

  if (activeQuiz) {
    const answeredCount = Object.keys(answers).length
    const totalQuestions = activeQuiz.questions.length

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge>{activeQuiz.courseTitle}</Badge>
            <h1 className="mt-2 text-2xl font-bold text-foreground">{activeQuiz.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {totalQuestions} questions · Passing score {activeQuiz.passingScore}%
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveQuiz(null)}
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
          >
            Back to Assessments
          </button>
        </div>

        {latestResult ? (
          <Card className="border-primary/25 bg-muted/40 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <StatusBadge status={latestResult.passed ? 'Passed' : 'Failed'} />
                <h2 className="mt-2 text-2xl font-bold text-foreground">
                  Score: {latestResult.score} / {latestResult.totalPoints} ({latestResult.percentage}
                  %)
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {latestResult.passed
                    ? 'Great work! Your score meets the passing requirement.'
                    : 'Review the explanations below and try again anytime.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startQuiz(activeQuiz)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
              >
                <RotateCcw className="size-3.5" /> Retake Assessment
              </button>
            </div>
          </Card>
        ) : null}

        <div className="space-y-4">
          {activeQuiz.questions.map((q, index) => {
            const chosen = answers[q.id]
            const isCorrect = latestResult ? chosen === q.correctIndex : false

            return (
              <Card key={q.id} className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-muted px-2.5 py-1 text-xs font-bold text-primary">
                      Q{index + 1}
                    </span>
                    <Badge variant="outline">
                      {q.type === 'true-false' ? 'True / False' : 'Multiple Choice'}
                    </Badge>
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {q.points} pts
                  </span>
                </div>

                <p className="mt-3 text-base font-semibold text-foreground">{q.prompt}</p>

                <div className="mt-4 grid gap-2.5">
                  {q.options.map((option, optIdx) => {
                    const selected = chosen === optIdx
                    const showCorrect = latestResult && optIdx === q.correctIndex
                    const showWrong = latestResult && selected && optIdx !== q.correctIndex

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={Boolean(latestResult)}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: optIdx,
                          }))
                        }
                        className={cn(
                          'flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors',
                          showCorrect
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : showWrong
                              ? 'border-red-300 bg-red-50 text-red-900'
                              : selected
                                ? 'border-primary bg-primary/5 font-semibold text-primary'
                                : 'border-border bg-card hover:bg-muted/60',
                        )}
                      >
                        <span>{option}</span>
                        {showCorrect ? <CheckCircle2 className="size-4 text-emerald-600" /> : null}
                        {showWrong ? <XCircle className="size-4 text-red-600" /> : null}
                      </button>
                    )
                  })}
                </div>

                {latestResult ? (
                  <p
                    className={cn(
                      'mt-3 rounded-xl px-3.5 py-2.5 text-xs',
                      isCorrect ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900',
                    )}
                  >
                    <strong>Feedback:</strong> {q.explanation}
                  </p>
                ) : null}
              </Card>
            )
          })}
        </div>

        {!latestResult ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="text-xs font-medium text-muted-foreground">
              {answeredCount} of {totalQuestions} questions answered
            </span>
            <button
              type="button"
              disabled={submitting || answeredCount < totalQuestions}
              onClick={submitQuiz}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {submitting ? 'Grading…' : 'Submit Answers'} <ArrowRight className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Knowledge Checks</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Assessments &amp; Quizzes
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Complete multiple-choice and True/False quizzes and review your instant score history.
        </p>
      </div>

      {/* Available Assessments */}
      <div className="grid gap-5 md:grid-cols-3">
        {assessments.map((assessment) => {
          const pastAttempt = history.find((h) => h.assessmentId === assessment.id)
          return (
            <Card key={assessment.id} className="flex flex-col p-6">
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

              <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <HelpCircle className="size-3.5 text-primary" /> {assessment.questions.length}{' '}
                  questions
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="size-3.5 text-primary" /> {assessment.durationMinutes} min
                </span>
              </div>

              <div className="mt-auto pt-5">
                <button
                  type="button"
                  onClick={() => startQuiz(assessment)}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  {pastAttempt ? 'Retake Assessment' : 'Start Assessment'}
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Assessment History */}
      <Card className="overflow-hidden">
        <div className="border-b border-border p-5 sm:p-6">
          <h2 className="text-base font-bold text-foreground">Assessment History</h2>
          <p className="text-xs text-muted-foreground">
            Recorded attempts, scores, and pass status across your courses
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Assessment</th>
                <th className="px-5 py-3 font-semibold">Course</th>
                <th className="px-5 py-3 font-semibold">Submitted</th>
                <th className="px-5 py-3 font-semibold">Score</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {history.map((attempt) => (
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
