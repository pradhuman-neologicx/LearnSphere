'use client'

import { ChevronDown, ChevronUp, FileText, PlayCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import type { Course } from '@/lib/api/types'

export function CourseCurriculumCard({
  course,
  openModuleId,
  onToggleModule,
}: {
  course: Course
  openModuleId: string
  onToggleModule: (moduleId: string) => void
}) {
  return (
    <Card className="p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Course Curriculum
          </p>
          <h2 className="mt-1 text-xl font-bold text-foreground">
            Modules &amp; Lessons ({course.modules.length} modules · {course.totalLessons}{' '}
            lessons)
          </h2>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {course.modules.map((mod) => {
          const isOpen = openModuleId === mod.id
          return (
            <div key={mod.id} className="overflow-hidden rounded-xl border border-border">
              <button
                type="button"
                onClick={() => onToggleModule(isOpen ? '' : mod.id)}
                className="flex w-full items-center justify-between gap-4 bg-muted/40 px-4 py-3.5 text-left hover:bg-muted/70"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">{mod.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {mod.description} · {mod.lessons.length} lessons
                  </p>
                </div>
                {isOpen ? (
                  <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
                ) : (
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                )}
              </button>

              {isOpen ? (
                <div className="divide-y divide-border bg-card">
                  {mod.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        {lesson.type === 'video' ? (
                          <PlayCircle className="size-4 shrink-0 text-primary" />
                        ) : (
                          <FileText className="size-4 shrink-0 text-accent" />
                        )}
                        <div>
                          <p className="font-medium text-foreground">{lesson.title}</p>
                          <p className="text-xs capitalize text-muted-foreground">
                            {lesson.type} lesson
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">
                        {lesson.duration}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
