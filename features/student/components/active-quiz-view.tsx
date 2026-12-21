'use client'

import {
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Timer,
  UserRound,
} from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { QuizQuestionCard } from '@/features/student/components/quiz-question-card'
import type { Assessment, AssessmentAttempt } from '@/lib/api/types'
import { cn } from '@/lib/utils'

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds)
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function QuizTimerBadge({ secondsLeft }: { secondsLeft: number }) {
  const isTimeUp = secondsLeft === 0
  const isTimeLow = secondsLeft <= 60 && secondsLeft > 0
  return (
    <span
      className={cn(
        'inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-bold tabular-nums',
        isTimeUp
          ? 'border-destructive-border bg-destructive-soft text-destructive-text'
          : isTimeLow
            ? 'border-warning-border bg-warning-soft text-warning-text'
            : 'border-border bg-card text-foreground',
      )}
    >
      <Timer className="size-4" />
      {isTimeUp ? 'Time Up' : formatTimer(secondsLeft)}
    </span>
  )
}

function QuizResultBanner({
  result,
  passingScore,
  onRetake,
}: {
  result: AssessmentAttempt
  passingScore: number
  onRetake: () => void
}) {
  return (
    <Card
      className={cn(
        'p-6',
        result.passed
          ? 'border-success-border bg-success-soft'
          : 'border-warning-border bg-warning-soft',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <StatusBadge status={result.passed ? 'Passed' : 'Failed'} />
          <h2 className="mt-2 text-2xl font-bold text-foreground">
            Score: {result.score} / {result.totalPoints} ({result.percentage}%)
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.passed
              ? 'Great work! Your score meets the passing requirement and is shared with your instructor.'
              : `Passing score is ${passingScore}%. Review the feedback below and retake anytime.`}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Submitted {result.submittedAt}
          </p>
        </div>
        <button
          type="button"
          onClick={onRetake}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <RotateCcw className="size-3.5" /> Retake Assessment
        </button>
      </div>
    </Card>
  )
}

export function ActiveQuizView({
  activeQuiz,
  answers,
  latestResult,
  secondsLeft,
  submitting,
  submitError,
  onSelectAnswer,
  onSubmit,
  onRetake,
  onBack,
}: {
  activeQuiz: Assessment
  answers: Record<string, number>
  latestResult: AssessmentAttempt | null
  secondsLeft: number
  submitting: boolean
  submitError: string
  onSelectAnswer: (questionId: string, optionIndex: number) => void
  onSubmit: () => void
  onRetake: () => void
  onBack: () => void
}) {
  const questions = activeQuiz.questions ?? []
  const totalQuestions = questions.length
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0)
  const progressPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0
  const showResults = Boolean(latestResult)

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
            {totalQuestions} question{totalQuestions === 1 ? '' : 's'} · {totalPoints} total
            points · Passing score {activeQuiz.passingScore}%
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {showResults ? null : <QuizTimerBadge secondsLeft={secondsLeft} />}
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
          >
            Back to Assessments
          </button>
        </div>
      </div>

      {showResults ? null : (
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
      )}

      {submitError ? (
        <div className="flex items-center gap-2 rounded-2xl border border-destructive-border bg-destructive-soft p-4 text-xs font-semibold text-destructive-text">
          <AlertCircle className="size-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      ) : null}

      {latestResult ? (
        <QuizResultBanner
          result={latestResult}
          passingScore={activeQuiz.passingScore}
          onRetake={onRetake}
        />
      ) : null}

      <div className="space-y-4">
        {questions.map((q, index) => (
          <QuizQuestionCard
            key={q.id}
            question={q}
            index={index}
            chosen={answers[q.id]}
            showResults={showResults}
            onSelectAnswer={(optIdx) => onSelectAnswer(q.id, optIdx)}
          />
        ))}
      </div>

      {showResults ? null : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
          <span className="text-xs font-medium text-muted-foreground">
            {answeredCount} of {totalQuestions} questions answered
            {answeredCount < totalQuestions ? ' — answer all questions to submit.' : ''}
          </span>
          <button
            type="button"
            disabled={submitting || answeredCount < totalQuestions}
            onClick={onSubmit}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {submitting ? 'Grading…' : 'Submit Answers'} <ArrowRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}
