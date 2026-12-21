'use client'

import { Check, Plus, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { cn } from '@/lib/utils'

export type DraftQuestion = {
  key: string
  type: 'mcq' | 'true-false'
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  points: string
}

export function AssessmentQuestionsBuilder({
  questions,
  onAddQuestion,
  onSwitchType,
  onUpdateQuestion,
  onUpdateOption,
  onRemoveQuestion,
}: {
  questions: DraftQuestion[]
  onAddQuestion: (type: 'mcq' | 'true-false') => void
  onSwitchType: (q: DraftQuestion, nextType: 'mcq' | 'true-false') => void
  onUpdateQuestion: (key: string, patch: Partial<DraftQuestion>) => void
  onUpdateOption: (q: DraftQuestion, optIdx: number, value: string) => void
  onRemoveQuestion: (key: string) => void
}) {
  return (
    <Card className="space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground">
            Questions Builder ({questions.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Add MCQ or True/False questions and select the correct answer.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAddQuestion('mcq')}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-primary hover:bg-muted"
          >
            <Plus className="size-3.5" /> Add MCQ
          </button>
          <button
            type="button"
            onClick={() => onAddQuestion('true-false')}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-primary hover:bg-muted"
          >
            <Plus className="size-3.5" /> Add True/False
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <div
            key={q.key}
            className="space-y-3 rounded-2xl border border-border bg-muted/30 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-foreground">
                Question {idx + 1}
              </span>
              <div className="flex items-center gap-2">
                <Select
                  value={q.type}
                  onChange={(e) =>
                    onSwitchType(q, e.target.value as 'mcq' | 'true-false')
                  }
                  className="h-8 rounded-full px-3 text-xs"
                >
                  <option value="mcq">Multiple Choice</option>
                  <option value="true-false">True / False</option>
                </Select>
                <Input
                  type="number"
                  min={1}
                  value={q.points}
                  onChange={(e) => onUpdateQuestion(q.key, { points: e.target.value })}
                  aria-label={`Points for question ${idx + 1}`}
                  className="h-8 w-20 text-xs"
                />
                <span className="text-[11px] text-muted-foreground">pts</span>
                {questions.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => onRemoveQuestion(q.key)}
                    aria-label={`Remove question ${idx + 1}`}
                    className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-destructive-text"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                ) : null}
              </div>
            </div>

            <Textarea
              value={q.prompt}
              onChange={(e) => onUpdateQuestion(q.key, { prompt: e.target.value })}
              placeholder="Enter question text…"
              className="min-h-18 bg-card text-sm"
            />

            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((opt, optIdx) => {
                const isCorrect = q.correctIndex === optIdx
                return (
                  <div
                    key={`${q.key}-opt-${optIdx}`}
                    className={cn(
                      'flex items-center gap-2 rounded-xl border bg-card px-3 py-2',
                      isCorrect ? 'border-success-border bg-success-soft' : 'border-border',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onUpdateQuestion(q.key, { correctIndex: optIdx })}
                      className={cn(
                        'grid size-5 shrink-0 place-items-center rounded-full border text-[10px] font-bold',
                        isCorrect
                          ? 'border-success-border bg-success text-white'
                          : 'border-border text-muted-foreground',
                      )}
                      title="Mark as correct answer"
                    >
                      {isCorrect ? <Check className="size-3" /> : optIdx + 1}
                    </button>
                    {q.type === 'true-false' ? (
                      <span className="text-xs font-semibold text-foreground">{opt}</span>
                    ) : (
                      <Input
                        value={opt}
                        onChange={(e) => onUpdateOption(q, optIdx, e.target.value)}
                        placeholder={`Option ${optIdx + 1}`}
                        className="h-8 border-0 bg-transparent px-1 text-xs shadow-none focus-visible:ring-0"
                      />
                    )}
                  </div>
                )
              })}
            </div>

            <Input
              value={q.explanation}
              onChange={(e) => onUpdateQuestion(q.key, { explanation: e.target.value })}
              placeholder="Explanation shown after student submits (optional)"
              className="h-9 bg-card text-xs"
            />
          </div>
        ))}
      </div>
    </Card>
  )
}
