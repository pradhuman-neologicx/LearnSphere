'use client'

import { ArrowLeft, ArrowRight, Check, Download, FileText } from 'lucide-react'
import { Card } from '@/components/ui/card'
import type { Lesson, LessonResource } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function LessonContentCard({
  lesson,
  selectedIndex,
  totalLessons,
  isCompleted,
  onMarkCompleted,
  onDownloadResource,
  onSelectLesson,
}: {
  lesson: Lesson & { moduleTitle: string }
  selectedIndex: number
  totalLessons: number
  isCompleted: boolean
  onMarkCompleted: () => void
  onDownloadResource: (res: LessonResource) => void
  onSelectLesson: (index: number) => void
}) {
  return (
    <Card className="p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            {lesson.moduleTitle} · Lesson {selectedIndex + 1} of {totalLessons}
          </p>
          <h1 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
            {lesson.title}
          </h1>
        </div>
        <button
          type="button"
          disabled={isCompleted}
          onClick={onMarkCompleted}
          className={cn(
            'inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-xs font-semibold transition-colors',
            isCompleted
              ? 'border border-success-border bg-success-soft text-success-text'
              : 'bg-primary text-primary-foreground hover:bg-primary/90',
          )}
        >
          <Check className="size-4" />
          {isCompleted ? 'Lesson Completed' : 'Mark as Completed'}
        </button>
      </div>

      <div className="mt-5 space-y-3 text-sm leading-relaxed text-foreground">
        <p className="font-medium text-muted-foreground">{lesson.summary}</p>
        {lesson.content.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {lesson.resources.length > 0 ? (
        <div className="mt-6 border-t border-border pt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Lesson Resources &amp; Handouts
          </h3>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {lesson.resources.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => onDownloadResource(res)}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText className="size-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {res.title}
                    </p>
                    <p className="text-[11px] uppercase text-muted-foreground">
                      {res.type} · {res.size}
                    </p>
                  </div>
                </div>
                <Download className="size-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
        <button
          type="button"
          disabled={selectedIndex === 0}
          onClick={() => onSelectLesson(selectedIndex - 1)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-45"
        >
          <ArrowLeft className="size-3.5" /> Previous Lesson
        </button>

        <button
          type="button"
          disabled={selectedIndex === totalLessons - 1 && isCompleted}
          onClick={() => {
            if (!isCompleted) {
              onMarkCompleted()
            } else if (selectedIndex < totalLessons - 1) {
              onSelectLesson(selectedIndex + 1)
            }
          }}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-45"
        >
          {selectedIndex === totalLessons - 1 ? 'Finish Course' : 'Complete & Next'}
          <ArrowRight className="size-3.5" />
        </button>
      </div>
    </Card>
  )
}
