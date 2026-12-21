'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Award, CheckCircle2, Clock3, HelpCircle } from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { PortalPageHeader } from '@/components/shared/portal-page-header'
import { StatCard } from '@/components/shared/stat-card'
import { ActiveQuizView } from '@/features/student/components/active-quiz-view'
import {
  AssessmentHistoryTable,
  StudentAssessmentCard,
} from '@/features/student/components/student-assessment-sections'
import { studentService } from '@/lib/api/services'
import type { Assessment, AssessmentAttempt } from '@/lib/api/types'

type FilterTab = 'all' | 'ready' | 'passed' | 'failed'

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
      setRefreshing(false)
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

  const latestAttemptByAssessment = useMemo(() => {
    const map = new Map<string, AssessmentAttempt>()
    for (const attempt of history) {
      if (!map.has(attempt.assessmentId)) {
        map.set(attempt.assessmentId, attempt)
      }
    }
    return map
  }, [history])

  const stats = useMemo(() => {
    let ready = 0
    let passed = 0
    for (const q of assessments) {
      const attempt = latestAttemptByAssessment.get(q.id)
      if (!attempt) ready += 1
      else if (attempt.passed) passed += 1
    }
    const avgScore =
      history.length > 0
        ? Math.round(history.reduce((sum, h) => sum + h.percentage, 0) / history.length)
        : 0
    return { total: assessments.length, ready, passed, avgScore }
  }, [assessments, history, latestAttemptByAssessment])

  const filteredAssessments = useMemo(() => {
    return assessments.filter((q) => {
      const latest = latestAttemptByAssessment.get(q.id)
      if (activeTab === 'ready') return !latest
      if (activeTab === 'passed') return Boolean(latest?.passed)
      if (activeTab === 'failed') return Boolean(latest && !latest.passed)
      return true
    })
  }, [assessments, latestAttemptByAssessment, activeTab])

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
    return (
      <ActiveQuizView
        activeQuiz={activeQuiz}
        answers={answers}
        latestResult={latestResult}
        secondsLeft={secondsLeft}
        submitting={submitting}
        submitError={submitError}
        onSelectAnswer={(questionId, optIdx) =>
          setAnswers((prev) => ({ ...prev, [questionId]: optIdx }))
        }
        onSubmit={() => void submitQuiz()}
        onRetake={() => startQuiz(activeQuiz)}
        onBack={() => {
          setActiveQuiz(null)
          refreshData(false)
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PortalPageHeader
        eyebrow="Knowledge Checks"
        title="Assessments & Quizzes"
        description="Complete assigned MCQ and True/False quizzes and review instant auto-graded results & explanations."
        refreshing={refreshing}
        onRefresh={() => refreshData(true)}
      />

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
                const a = latestAttemptByAssessment.get(q.id)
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
          {filteredAssessments.map((assessment) => (
            <StudentAssessmentCard
              key={assessment.id}
              assessment={assessment}
              pastAttempt={latestAttemptByAssessment.get(assessment.id)}
              onStart={() => startQuiz(assessment)}
              onReview={(attempt) => reviewAttempt(assessment, attempt)}
            />
          ))}
        </div>
      )}

      <AssessmentHistoryTable
        assessments={assessments}
        history={history}
        onReview={reviewAttempt}
      />
    </div>
  )
}
