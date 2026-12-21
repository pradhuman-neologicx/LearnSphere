'use client'

import { Plus, Trash2 } from 'lucide-react'
import { CardSectionHeader } from '@/components/shared/card-section-header'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

export function CourseObjectivesCard({
  objectives,
  objectiveKeys,
  onAddObjective,
  onUpdateObjective,
  onRemoveObjective,
}: {
  objectives: string[]
  objectiveKeys: string[]
  onAddObjective: () => void
  onUpdateObjective: (index: number, value: string) => void
  onRemoveObjective: (index: number) => void
}) {
  return (
    <Card className="space-y-4 p-6">
      <CardSectionHeader
        title="Objectives & Learning Outcomes"
        description="Clear outcomes displayed on the public course syllabus page."
        action={
          <button
            type="button"
            onClick={onAddObjective}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-primary hover:bg-muted"
          >
            <Plus className="size-3.5" /> Add Objective
          </button>
        }
      />
      <div className="space-y-2.5">
        {objectives.map((obj, idx) => (
          <div key={objectiveKeys[idx] ?? obj} className="flex items-center gap-2">
            <Input
              value={obj}
              onChange={(e) => onUpdateObjective(idx, e.target.value)}
              placeholder={`Learning outcome ${idx + 1}`}
            />
            {objectives.length > 1 ? (
              <button
                type="button"
                aria-label={`Remove objective ${idx + 1}`}
                onClick={() => onRemoveObjective(idx)}
                className="grid size-10 shrink-0 place-items-center rounded-xl border border-border text-muted-foreground hover:text-destructive-text"
              >
                <Trash2 className="size-4" />
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  )
}
