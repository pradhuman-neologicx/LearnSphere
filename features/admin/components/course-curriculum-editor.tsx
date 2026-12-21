'use client'

import { FileText, FileUp, Plus, Trash2, Video, X } from 'lucide-react'
import { CardSectionHeader } from '@/components/shared/card-section-header'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { CourseModule, Lesson, LessonType } from '@/lib/api/types'

export function CourseCurriculumEditor({
  modules,
  onAddModule,
  onRemoveModule,
  onUpdateModuleTitle,
  onAddLesson,
  onUpdateLesson,
  onRemoveLesson,
  onVideoUpload,
  onResourcesUpload,
  onRemoveResource,
}: {
  modules: CourseModule[]
  onAddModule: () => void
  onRemoveModule: (modIdx: number) => void
  onUpdateModuleTitle: (modIdx: number, title: string) => void
  onAddLesson: (modIdx: number) => void
  onUpdateLesson: (modIdx: number, lessonIdx: number, patch: Partial<Lesson>) => void
  onRemoveLesson: (modIdx: number, lessonIdx: number) => void
  onVideoUpload: (modIdx: number, lessonIdx: number, file: File) => void
  onResourcesUpload: (modIdx: number, lessonIdx: number, files: FileList) => void
  onRemoveResource: (modIdx: number, lessonIdx: number, resourceId: string) => void
}) {
  return (
    <Card className="space-y-4 p-6">
      <CardSectionHeader
        title="Course Curriculum & Modules"
        description="Organize modules, video/text lessons, and downloadable PDF or document resources."
        action={
          <button
            type="button"
            onClick={onAddModule}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-primary hover:bg-muted"
          >
            <Plus className="size-3.5" /> Add Module
          </button>
        }
      />

      <div className="space-y-4">
        {modules.map((mod, mIdx) => (
          <div key={mod.id} className="rounded-2xl border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-2">
              <Input
                value={mod.title}
                onChange={(e) => onUpdateModuleTitle(mIdx, e.target.value)}
                placeholder="Module title"
                className="h-10 font-semibold"
              />
              {modules.length > 1 ? (
                <button
                  type="button"
                  aria-label={`Remove module ${mIdx + 1}`}
                  onClick={() => onRemoveModule(mIdx)}
                  className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted-foreground hover:text-destructive-text"
                >
                  <Trash2 className="size-4" />
                </button>
              ) : null}
            </div>

            <div className="mt-3 space-y-3">
              {mod.lessons.map((lesson, lIdx) => (
                <div
                  key={lesson.id}
                  className="space-y-3 rounded-xl border border-border bg-card p-4"
                >
                  <div className="grid gap-2.5 sm:grid-cols-12">
                    <Input
                      value={lesson.title}
                      onChange={(e) =>
                        onUpdateLesson(mIdx, lIdx, { title: e.target.value })
                      }
                      placeholder="Lesson title"
                      className="h-9 text-xs sm:col-span-6"
                    />
                    <Select
                      value={lesson.type}
                      onChange={(e) =>
                        onUpdateLesson(mIdx, lIdx, {
                          type: e.target.value as LessonType,
                        })
                      }
                      className="h-9 text-xs sm:col-span-3"
                    >
                      <option value="video">Video</option>
                      <option value="text">Text</option>
                      <option value="document">PDF / Document</option>
                    </Select>
                    <div className="flex items-center gap-1.5 sm:col-span-3">
                      <Input
                        value={lesson.duration}
                        onChange={(e) =>
                          onUpdateLesson(mIdx, lIdx, { duration: e.target.value })
                        }
                        placeholder="10:00"
                        className="h-9 text-xs"
                      />
                      {mod.lessons.length > 1 ? (
                        <button
                          type="button"
                          aria-label={`Remove lesson ${lIdx + 1}`}
                          onClick={() => onRemoveLesson(mIdx, lIdx)}
                          className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-destructive-text"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {lesson.type === 'video' ? (
                    <div className="grid gap-2 rounded-xl bg-muted/40 p-2.5 sm:grid-cols-12">
                      <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-primary/50 bg-card px-3 py-2 text-[11px] font-semibold text-primary hover:bg-muted sm:col-span-5">
                        <Video className="size-3.5 shrink-0" />
                        <span className="truncate">
                          {lesson.videoFileName ?? 'Upload Video (MP4/WebM)'}
                        </span>
                        <input
                          type="file"
                          accept="video/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) onVideoUpload(mIdx, lIdx, file)
                          }}
                        />
                      </label>
                      <Input
                        value={lesson.videoUrl ?? ''}
                        onChange={(e) =>
                          onUpdateLesson(mIdx, lIdx, { videoUrl: e.target.value })
                        }
                        placeholder="Or paste video URL (https://...)"
                        className="h-9 text-xs sm:col-span-7"
                      />
                    </div>
                  ) : null}

                  <div className="space-y-2">
                    <Input
                      value={lesson.summary}
                      onChange={(e) =>
                        onUpdateLesson(mIdx, lIdx, { summary: e.target.value })
                      }
                      placeholder="Lesson short summary"
                      className="h-9 text-xs"
                    />
                    <Textarea
                      value={lesson.content.join('\n\n')}
                      onChange={(e) =>
                        onUpdateLesson(mIdx, lIdx, {
                          content: e.target.value
                            .split(/\n{2,}/)
                            .map((p) => p.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Text-based learning material / lesson reading notes (separate paragraphs with a blank line)…"
                      className="min-h-20 text-xs"
                    />
                  </div>

                  <div className="space-y-2 rounded-xl bg-muted/40 p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-foreground">
                        PDF &amp; Document Resources ({lesson.resources.length})
                      </span>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/40 bg-card px-3 py-1 text-[11px] font-semibold text-primary hover:bg-muted">
                        <FileUp className="size-3.5" /> Upload PDF / Doc
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                          multiple
                          className="sr-only"
                          onChange={(e) => {
                            if (e.target.files?.length) {
                              onResourcesUpload(mIdx, lIdx, e.target.files)
                              e.target.value = ''
                            }
                          }}
                        />
                      </label>
                    </div>

                    {lesson.resources.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {lesson.resources.map((res) => (
                          <span
                            key={res.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px]"
                          >
                            <FileText className="size-3 text-primary" />
                            <span className="max-w-44 truncate font-medium">
                              {res.title}
                            </span>
                            <span className="text-muted-foreground">({res.size})</span>
                            <button
                              type="button"
                              aria-label={`Remove ${res.title}`}
                              onClick={() => onRemoveResource(mIdx, lIdx, res.id)}
                              className="text-muted-foreground hover:text-destructive-text"
                            >
                              <X className="size-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => onAddLesson(mIdx)}
                className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-primary hover:underline"
              >
                <Plus className="size-3" /> Add Lesson
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
