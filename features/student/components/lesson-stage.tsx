'use client'

import { FileText, Pause, Play, Volume2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import type { Lesson } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function LessonStage({
  lesson,
  isPlaying,
  onTogglePlaying,
}: {
  lesson: Lesson & { moduleTitle: string }
  isPlaying: boolean
  onTogglePlaying: () => void
}) {
  if (lesson.type !== 'video') {
    return (
      <Card className="border-primary/20 bg-muted/50 p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
          <FileText className="size-4" />
          <span>
            {lesson.type === 'document'
              ? 'Document & Slide Study Guide'
              : 'Text Reading Material'}
          </span>
        </div>
        <h2 className="mt-2 text-xl font-bold text-foreground">{lesson.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {lesson.summary}
        </p>
      </Card>
    )
  }

  if (lesson.videoUrl) {
    return (
      <div className="overflow-hidden rounded-2xl border border-border bg-foreground shadow-sm">
        <video
          key={lesson.id}
          src={lesson.videoUrl}
          controls
          className="aspect-video w-full bg-black"
        />
        <div className="flex items-center justify-between px-4 py-2.5 text-xs text-slate-300">
          <span>{lesson.videoTitle ?? lesson.title}</span>
          <span>{lesson.duration}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-72 flex-col justify-between overflow-hidden rounded-2xl bg-foreground p-6 text-card shadow-sm sm:min-h-88">
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span className="rounded-full bg-white/10 px-3 py-1 font-semibold">
          Video Lesson · {lesson.duration}
        </span>
        <span>{lesson.moduleTitle}</span>
      </div>

      <div className="my-auto flex flex-col items-center py-6 text-center">
        <button
          type="button"
          onClick={onTogglePlaying}
          aria-label={isPlaying ? 'Pause video lesson' : 'Play video lesson'}
          className="grid size-16 place-items-center rounded-full border border-white/40 bg-white/15 text-white transition-transform hover:scale-105"
        >
          {isPlaying ? <Pause className="size-7" /> : <Play className="size-7" />}
        </button>
        <p className="mt-4 text-sm font-semibold text-white">
          {lesson.videoTitle ?? lesson.title}
        </p>
        <p className="mt-1 text-xs text-slate-300">
          {isPlaying ? 'Playing demo lesson stream…' : 'Click play to preview lesson'}
        </p>
      </div>

      <div className="flex items-center gap-3 text-xs text-slate-300">
        <Volume2 className="size-4 shrink-0" />
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
          <div
            className={cn(
              'h-full rounded-full bg-primary transition-[width] duration-500',
              isPlaying ? 'w-2/3' : 'w-1/4',
            )}
          />
        </div>
        <span>{lesson.duration}</span>
      </div>
    </div>
  )
}
