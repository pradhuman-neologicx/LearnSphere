'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock3,
  Eye,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  Timer,
  UserRound,
  XCircle,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { studentService } from '@/lib/api/services'
import type { Assessment, AssessmentAttempt } from '@/lib/api/types'
import { cn } from '@/lib/utils'

type FilterTab = 'all' | 'ready' | 'passed' | 'failed'

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds)
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function AssessmentsClient({
  initialAssessments,
  initialHistory,
}: {
  initialAssessments: Assessment[]
  initialHistory: AssessmentAttempt[]
}) {
  const [assessments, setAssessments] = useState<Assessment[]>(initialAssessments ?? [])
  const [history, setHistory] = useState<AssessmentAttempt[]>(initialHistory ?? [])
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [activeQuiz, setActiveQuiz] = useState<Assessment | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [latestResult, setLatestResult] = useState<AssessmentAttempt | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [secondsLeft, setSecondsLeft] = useState<number>(0)

  const refreshData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const res = await studentService.getAssessments()
      setAssessments(res.data.assessments ?? [])
      setHistory(res.data.history ?? [])
    } catch {
      // Keep current state
    } finally {
      if (showSpinner) setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    refreshData(false)
    const onFocus = () => {
      if (!activeQuiz) refreshData(false)
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refreshData, activeQuiz])

  // Countdown timer while actively taking an assessment
  useEffect(() => {
    if (!activeQuiz || latestResult) return
    if (secondsLeft <= 0) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [activeQuiz, latestResult, secondsLeft])

  const stats = useMemo(() => {
    let ready = 0
    let passed = 0
    for (const q of assessments) {
      const attempt = history.find((h) => h.assessmentId === q.id)
      if (!attempt) ready += 1
      else if (attempt.passed) passed += 1
    }
    const avgScore =
      history.length > 0
        ? Math.round(history.reduce((sum, h) => sum + h.percentage, 0) / history.length)
        : 0
    return { total: assessments.length, ready, passed, avgScore }
  }, [assessments, history])

  const filteredAssessments = useMemo(() => {
    return assessments.filter((q) => {
      const latest = history.find((h) => h.assessmentId === q.id)
      if (activeTab === 'ready') return !latest
      if (activeTab === 'passed') return Boolean(latest?.passed)
      if (activeTab === 'failed') return Boolean(latest && !latest.passed)
      return true
    })
  }, [assessments, history, activeTab])

  function startQuiz(assessment: Assessment) {
    setActiveQuiz(assessment)
    setAnswers({})
    setLatestResult(null)
    setSubmitError('')
    setSecondsLeft(Math.max(1, assessment.durationMinutes) * 60)
  }

  function reviewAttempt(assessment: Assessment, attempt: AssessmentAttempt) {
    setActiveQuiz(assessment)
    setAnswers({ ...(attempt.answers ?? {}) })
    setLatestResult(attempt)
    setSubmitError('')
    setSecondsLeft(0)
  }

  async function submitQuiz() {
    if (!activeQuiz) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const res = await studentService.submitAssessment({
        assessmentId: activeQuiz.id,
        answers,
      })
      setLatestResult(res.data.attempt)
      setHistory((prev) => [res.data.attempt, ...prev])
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit quiz answers.')
    } finally {
      setSubmitting(false)
    }
  }

  if (activeQuiz) {
    const questions = activeQuiz.questions ?? []
    const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length
    const totalQuestions = questions.length
    const totalPoints = questions.reduce((sum, q) => sum + q.points, 0)
    const progressPercent =
      totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0
    const isTimeLow = !latestResult && secondsLeft <= 60 && secondsLeft > 0
    const isTimeUp = !latestResult && secondsLeft === 0

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{activeQuiz.courseTitle}</Badge>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <UserRound className="size-3.5" />
                {activeQuiz.assignedBy}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-foreground">{activeQuiz.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {totalQuestions} question{totalQuestions === 1 ? '' : 's'} · {totalPoints} total points · Passing score {activeQuiz.passingScore}%
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {!latestResult ? (
              <span
                className={cn(
                  'inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-bold tabular-nums',
                  isTimeUp
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : isTimeLow
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-border bg-card text-foreground',
                )}
              >
                <Timer className="size-4" />
                {isTimeUp ? 'Time Up' : formatTimer(secondsLeft)}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setActiveQuiz(null)
                refreshData(false)
              }}
              className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
            >
              Back to Assessments
            </button>
          </div>
        </div>

        {!latestResult ? (
          <Card className="p-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-foreground">
                Progress: {answeredCount} / {totalQuestions} answered
              </span>
              <span className="text-primary">{progressPercent}%</span>
            </div>
            <div className="mt-2">
              <Progress value={progressPercent} />
            </div>
          </Card>
        ) : null}

        {submitError ? (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
            <AlertCircle className="size-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        ) : null}

        {latestResult ? (
          <Card
            className={cn(
              'p-6',
              latestResult.passed
                ? 'border-emerald-200 bg-emerald-50/70'
                : 'border-amber-200 bg-amber-50/70',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <StatusBadge status={latestResult.passed ? 'Passed' : 'Failed'} />
                <h2 className="mt-2 text-2xl font-bold text-foreground">
                  Score: {latestResult.score} / {latestResult.totalPoints} ({latestResult.percentage}%)
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {latestResult.passed
                    ? 'Great work! Your score meets the passing requirement and is shared with your instructor.'
                    : `Passing score is ${activeQuiz.passingScore}%. Review the feedback below and retake anytime.`}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Submitted {latestResult.submittedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startQuiz(activeQuiz)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <RotateCcw className="size-3.5" /> Retake Assessment
              </button>
            </div>
          </Card>
        ) : null}

        <div className="space-y-4">
          {questions.map((q, index) => {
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
                        key={`${q.id}-${optIdx}`}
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
                        {showCorrect ? (
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                        ) : null}
                        {showWrong ? <XCircle className="size-4 shrink-0 text-red-600" /> : null}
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
              {answeredCount < totalQuestions ? ' — answer all questions to submit.' : ''}
            </span>
            <button
              type="button"
              disabled={submitting || answeredCount < totalQuestions}
              onClick={submitQuiz}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {submitting ? 'Grading…' : 'Submit Answers'} <ArrowRight className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Knowledge Checks</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Assessments &amp; Quizzes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete assigned MCQ and True/False quizzes and review instant auto-graded results &amp; explanations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refreshData(true)}
          disabled={refreshing}
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
        >
          <RefreshCw className={`size-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assigned Quizzes"
          value={stats.total}
          hint="Available for your account"
          icon={<HelpCircle className="size-4" />}
        />
        <StatCard
          label="Ready to Attempt"
          value={stats.ready}
          hint="Not yet attempted"
          icon={<Clock3 className="size-4" />}
        />
        <StatCard
          label="Passed"
          value={stats.passed}
          hint="Met passing score"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Average Score"
          value={history.length > 0 ? `${stats.avgScore}%` : '—'}
          hint={`${history.length} total attempt${history.length === 1 ? '' : 's'}`}
          icon={<Award className="size-4" />}
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: 'all', label: `All (${stats.total})` },
            { key: 'ready', label: `Ready (${stats.ready})` },
            { key: 'passed', label: `Passed (${stats.passed})` },
            {
              key: 'failed',
              label: `Needs Retry (${assessments.filter((q) => {
                const a = history.find((h) => h.assessmentId === q.id)
                return a && !a.passed
              }).length})`,
            },
          ] as Array<{ key: FilterTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`h-8 rounded-full px-4 text-xs font-semibold transition ${
              activeTab === tab.key
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Available Assessments */}
      {filteredAssessments.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="size-6" />}
          title="No assessments in this view"
          description="When your instructor creates and assigns a quiz to you, it will appear here automatically."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredAssessments.map((assessment) => {
            const pastAttempt = history.find((h) => h.assessmentId === assessment.id)
            const totalPoints = (assessment.questions ?? []).reduce((sum, q) => sum + q.points, 0)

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
                  Assigned by <strong className="text-foreground">{assessment.assignedBy}</strong> · Pass {assessment.passingScore}%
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
                    onClick={() => startQuiz(assessment)}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    {pastAttempt ? 'Retake Assessment' : 'Start Assessment'}
                    <ArrowRight className="size-3.5" />
                  </button>
                  {pastAttempt ? (
                    <button
                      type="button"
                      onClick={() => reviewAttempt(assessment, pastAttempt)}
                      className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      <Eye className="size-3.5" />
                      Review Last Attempt
                    </button>
                  ) : null}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Assessment History */}
      <Card className="overflow-hidden">
        <div className="border-b border-border p-5 sm:p-6">
          <h2 className="text-base font-bold text-foreground">Assessment History</h2>
          <p className="text-xs text-muted-foreground">
            Recorded attempts, scores, and pass status across your courses
          </p>
        </div>
        {history.length === 0 ? (
          <p className="p-6 text-xs text-muted-foreground">
            No attempts recorded yet. Start any assigned quiz above to see your instant score history.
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
                  <th className="px-5 py-3 font-semibold text-right">Review</th>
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
                            onClick={() => reviewAttempt(quiz, attempt)}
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
    </div>
  )
}
