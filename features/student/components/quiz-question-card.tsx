'use client'

import { CheckCircle2, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { Assessment } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function QuizQuestionCard({
  question,
  index,
  chosen,
  showResults,
  onSelectAnswer,
}: {
  question: Assessment['questions'][number]
  index: number
  chosen: number | undefined
  showResults: boolean
  onSelectAnswer: (optionIndex: number) => void
}) {
  const isCorrect = showResults ? chosen === question.correctIndex : false

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-muted px-2.5 py-1 text-xs font-bold text-primary">
            Q{index + 1}
          </span>
          <Badge variant="outline">
            {question.type === 'true-false' ? 'True / False' : 'Multiple Choice'}
          </Badge>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {question.points} pts
        </span>
      </div>

      <p className="mt-3 text-base font-semibold text-foreground">{question.prompt}</p>

      <div className="mt-4 grid gap-2.5">
        {question.options.map((option, optIdx) => {
          const selected = chosen === optIdx
          const showCorrect = showResults && optIdx === question.correctIndex
          const showWrong = showResults && selected && optIdx !== question.correctIndex

          return (
            <button
              key={`${question.id}-${option}`}
              type="button"
              disabled={showResults}
              onClick={() => onSelectAnswer(optIdx)}
              className={cn(
                'flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors',
                showCorrect
                  ? 'border-success-border bg-success-soft text-success-text'
                  : showWrong
                    ? 'border-destructive-border bg-destructive-soft text-destructive-text'
                    : selected
                      ? 'border-primary bg-primary/5 font-semibold text-primary'
                      : 'border-border bg-card hover:bg-muted/60',
              )}
            >
              <span>{option}</span>
              {showCorrect ? (
                <CheckCircle2 className="size-4 shrink-0 text-success-text" />
              ) : null}
              {showWrong ? <XCircle className="size-4 shrink-0 text-destructive-text" /> : null}
            </button>
          )
        })}
      </div>

      {showResults ? (
        <p
          className={cn(
            'mt-3 rounded-xl px-3.5 py-2.5 text-xs',
            isCorrect ? 'bg-success-soft text-success-text' : 'bg-warning-soft text-warning-text',
          )}
        >
          <strong>Feedback:</strong> {question.explanation}
        </p>
      ) : null}
    </Card>
  )
}
