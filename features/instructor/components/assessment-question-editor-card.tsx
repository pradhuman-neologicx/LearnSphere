'use client'

import { Check, Plus, Trash2, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { InstructorDraftQuestion } from '@/features/instructor/components/assessment-editor-modal'

export function AssessmentQuestionEditorCard({
  question: q,
  index: qIndex,
  canRemove,
  onRemove,
  onUpdate,
  onAddOption,
  onUpdateOption,
  onRemoveOption,
}: {
  question: InstructorDraftQuestion
  index: number
  canRemove: boolean
  onRemove: (key: string) => void
  onUpdate: (key: string, patch: Partial<InstructorDraftQuestion>) => void
  onAddOption: (key: string) => void
  onUpdateOption: (key: string, optIdx: number, value: string) => void
  onRemoveOption: (key: string, optIdx: number) => void
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
            Q{qIndex + 1}
          </span>
          <Select
            value={q.type}
            onChange={(e) =>
              onUpdate(q.key, {
                type: e.target.value as 'mcq' | 'true-false',
              })
            }
            className="h-8 bg-card text-xs"
          >
            <option value="mcq">Multiple Choice</option>
            <option value="true-false">True / False</option>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-muted-foreground">Pts:</span>
            <Input
              type="number"
              min={1}
              max={500}
              value={q.points}
              onChange={(e) => onUpdate(q.key, { points: e.target.value })}
              className="h-8 w-20 bg-card text-xs"
            />
          </div>
          {canRemove ? (
            <button
              type="button"
              onClick={() => onRemove(q.key)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive-soft hover:text-destructive-text"
              aria-label="Remove question"
            >
              <Trash2 className="size-4" />
            </button>
          ) : null}
        </div>
      </div>

      <Input
        value={q.prompt}
        onChange={(e) => onUpdate(q.key, { prompt: e.target.value })}
        placeholder="Enter question prompt…"
        className="bg-card"
      />

      <div className="space-y-2">
        {q.options.map((opt, optIdx) => {
          const isCorrect = q.correctIndex === optIdx
          return (
            <div key={`${q.key}-opt-${optIdx}`} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdate(q.key, { correctIndex: optIdx })}
                title="Mark as correct answer"
                className={`grid size-6 shrink-0 place-items-center rounded-full border-2 transition ${
                  isCorrect
                    ? 'border-success-border bg-success text-white'
                    : 'border-border bg-card hover:border-success-border'
                }`}
              >
                {isCorrect ? <Check className="size-3.5" /> : null}
              </button>
              {q.type === 'true-false' ? (
                <button
                  type="button"
                  onClick={() => onUpdate(q.key, { correctIndex: optIdx })}
                  className={`flex-1 cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-semibold ${
                    isCorrect
                      ? 'border-success-border bg-success-soft text-success-text'
                      : 'border-border bg-card text-foreground'
                  }`}
                >
                  {opt}
                  {isCorrect ? ' (Correct Answer)' : ''}
                </button>
              ) : (
                <>
                  <Input
                    value={opt}
                    onChange={(e) => onUpdateOption(q.key, optIdx, e.target.value)}
                    placeholder={`Option ${optIdx + 1}${isCorrect ? ' (Correct)' : ''}`}
                    className={`h-9 bg-card text-xs ${
                      isCorrect ? 'border-success-border ring-1 ring-success-border' : ''
                    }`}
                  />
                  {q.options.length > 2 ? (
                    <button
                      type="button"
                      onClick={() => onRemoveOption(q.key, optIdx)}
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                      aria-label="Remove option"
                    >
                      <X className="size-3.5" />
                    </button>
                  ) : null}
                </>
              )}
            </div>
          )
        })}

        {q.type === 'mcq' && q.options.length < 6 ? (
          <button
            type="button"
            onClick={() => onAddOption(q.key)}
            className="inline-flex items-center gap-1 pl-8 text-[11px] font-semibold text-primary hover:underline"
          >
            <Plus className="size-3" /> Add Option
          </button>
        ) : null}
      </div>

      <Input
        value={q.explanation}
        onChange={(e) => onUpdate(q.key, { explanation: e.target.value })}
        placeholder="Optional explanation shown to students after submission…"
        className="h-9 bg-card text-xs"
      />
    </div>
  )
}
