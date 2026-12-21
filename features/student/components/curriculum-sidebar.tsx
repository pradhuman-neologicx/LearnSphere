'use client'

import { useMemo } from 'react'
import { BookOpen, CheckCircle2, CirclePlay } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Course, Lesson } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function CurriculumSidebar({
  course,
  flatLessons,
  completedSet,
  progressPercent,
  selectedIndex,
  onSelectLesson,
}: {
  course: Course
  flatLessons: Array<Lesson & { moduleTitle: string }>
  completedSet: Set<string>
  progressPercent: number
  selectedIndex: number
  onSelectLesson: (index: number) => void
}) {
  const indexById = useMemo(() => {
    const map = new Map<string, number>()
    flatLessons.forEach((l, i) => map.set(l.id, i))
    return map
  }, [flatLessons])

  return (
    <aside className="lg:col-span-4">
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">Course Curriculum</h2>
          <span className="text-xs font-bold text-primary">{progressPercent}%</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {completedSet.size} of {flatLessons.length} lessons completed
        </p>
        <Progress value={progressPercent} className="mt-3" />

        <div className="mt-5 space-y-5">
          {course.modules.map((mod) => (
            <div key={mod.id}>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {mod.title}
              </p>
              <div className="space-y-1.5">
                {mod.lessons.map((item) => {
                  const idx = indexById.get(item.id) ?? 0
                  const isSelected = idx === selectedIndex
                  const isDone = completedSet.has(item.id)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectLesson(idx)}
                      className={cn(
                        'flex w-full items-start gap-2.5 rounded-xl p-2.5 text-left transition-colors',
                        isSelected
                          ? 'bg-muted text-primary'
                          : 'text-foreground hover:bg-muted/60',
                      )}
                    >
                      <span className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="size-4 text-success-text" />
                        ) : item.type === 'video' ? (
                          <CirclePlay className="size-4 text-primary" />
                        ) : (
                          <BookOpen className="size-4 text-accent" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold">
                          {item.title}
                        </span>
                        <span className="text-[11px] capitalize text-muted-foreground">
                          {item.type} · {item.duration}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </aside>
  )
}
