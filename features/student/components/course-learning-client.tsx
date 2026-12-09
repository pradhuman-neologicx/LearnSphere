'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  CirclePlay,
  Download,
  FileText,
  Lock,
  Pause,
  Play,
  Volume2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { studentService } from '@/lib/api/services'
import type { Course, CourseEnrollment, LessonResource } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function CourseLearningClient({
  initialCourse,
  initialEnrollment,
}: {
  initialCourse: Course
  initialEnrollment: CourseEnrollment | null
}) {
  const [course] = useState(initialCourse)
  const [enrollment, setEnrollment] = useState<CourseEnrollment | null>(initialEnrollment)
  const [enrolling, setEnrolling] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeTab, setActiveTab] = useState<'lesson' | 'overview'>('lesson')
  const [notice, setNotice] = useState('')

  const flatLessons = useMemo(
    () =>
      course.modules.flatMap((mod) =>
        mod.lessons.map((lesson) => ({
          ...lesson,
          moduleId: mod.id,
          moduleTitle: mod.title,
        })),
      ),
    [course],
  )

  const initialLessonIndex = useMemo(() => {
    if (!initialEnrollment) return 0
    const idx = flatLessons.findIndex((l) => l.id === initialEnrollment.lastAccessedLessonId)
    return idx >= 0 ? idx : 0
  }, [flatLessons, initialEnrollment])

  const [selectedIndex, setSelectedIndex] = useState(initialLessonIndex)

  useEffect(() => {
    studentService
      .getCourseWorkspace(course.slug)
      .then((res) => {
        setEnrollment(res.data.enrollment)
        if (res.data.enrollment) {
          const idx = flatLessons.findIndex(
            (l) => l.id === res.data.enrollment?.lastAccessedLessonId,
          )
          if (idx >= 0) setSelectedIndex(idx)
        }
      })
      .catch(() => {})
  }, [course.slug, flatLessons])

  async function handleEnrollNow() {
    setEnrolling(true)
    try {
      const res = await studentService.enrollInCourse(course.id)
      setEnrollment(res.data.enrollment)
    } finally {
      setEnrolling(false)
    }
  }

  // Enrolment Access Guard
  if (!enrollment) {
    return (
      <Card className="mx-auto max-w-2xl p-8 text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-primary">
          <Lock className="size-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-foreground">
          Enrolment Required to Access Lessons
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Student access is restricted to courses you are enrolled in. Enrol in{' '}
          <strong className="text-foreground">{course.title}</strong> ({course.priceLabel}) to
          unlock all modules, resources, and progress tracking.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={enrolling}
            onClick={handleEnrollNow}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
          >
            {enrolling
              ? 'Enrolling…'
              : course.isFree
                ? 'Enrol for Free'
                : `Enrol Now (${course.priceLabel})`}
            <ArrowRight className="size-4" />
          </button>
          <Link
            href="/student/courses"
            className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground hover:bg-muted"
          >
            Back to My Courses
          </Link>
        </div>
      </Card>
    )
  }

  const currentLesson = flatLessons[selectedIndex] ?? flatLessons[0]
  const completedSet = new Set(enrollment.completedLessonIds)
  const isCurrentCompleted = completedSet.has(currentLesson.id)

  async function selectLesson(index: number) {
    setSelectedIndex(index)
    setIsPlaying(false)
    setActiveTab('lesson')
    const target = flatLessons[index]
    if (target) {
      const res = await studentService.updateLessonProgress({
        courseId: course.id,
        lessonId: target.id,
        completed: false,
      })
      setEnrollment(res.data.enrollment)
    }
  }

  async function markCompletedAndAdvance() {
    const res = await studentService.updateLessonProgress({
      courseId: course.id,
      lessonId: currentLesson.id,
      completed: true,
    })
    setEnrollment(res.data.enrollment)
    if (res.data.newCertificate) {
      setNotice(
        `Course completed! Certificate ${res.data.newCertificate.certificateNumber} has been issued.`,
      )
    } else if (selectedIndex < flatLessons.length - 1) {
      setSelectedIndex(selectedIndex + 1)
      setIsPlaying(false)
    }
  }

  function downloadResourceFile(resource: LessonResource) {
    if (
      resource.url &&
      !resource.url.startsWith('#') &&
      (resource.url.startsWith('data:') ||
        resource.url.startsWith('blob:') ||
        resource.url.startsWith('http'))
    ) {
      const a = document.createElement('a')
      a.href = resource.url
      a.download = resource.title
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
      document.body.appendChild(a)
      a.click()
      a.remove()
      return
    }

    const content = [
      `LearnSphere Course Resource`,
      `Course: ${course.title}`,
      `Lesson: ${currentLesson.title}`,
      `Resource: ${resource.title} (${resource.type.toUpperCase()})`,
      ``,
      `Summary:`,
      currentLesson.summary,
      ``,
      ...currentLesson.content,
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = resource.title.replace(/\.(pdf|docx)$/i, '.txt')
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/student/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-3.5" /> My Courses
          </Link>
          <span className="text-border">/</span>
          <span className="text-xs font-bold text-foreground sm:text-sm">{course.title}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('lesson')}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold',
              activeTab === 'lesson'
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-muted-foreground',
            )}
          >
            Lesson Player
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold',
              activeTab === 'overview'
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-muted-foreground',
            )}
          >
            Course Overview
          </button>
        </div>
      </div>

      {notice ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <Award className="size-5 shrink-0 text-emerald-700" />
            <span>{notice}</span>
          </div>
          <Link
            href="/student/certificates"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-xs font-semibold text-white"
          >
            View &amp; Download Certificate <ArrowRight className="size-3.5" />
          </Link>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Learning Content */}
        <div className="space-y-5 lg:col-span-8">
          {activeTab === 'overview' ? (
            <Card className="p-6 sm:p-7">
              <Badge>{course.category}</Badge>
              <h1 className="mt-3 text-2xl font-bold text-foreground">{course.title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {course.description}
              </p>
              <h2 className="mt-6 text-sm font-bold uppercase tracking-wider text-primary">
                Learning Objectives
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-foreground">
                {course.objectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : (
            <>
              {/* Format-Aware Lesson Stage */}
              {currentLesson.type === 'video' ? (
                currentLesson.videoUrl ? (
                  <div className="overflow-hidden rounded-2xl border border-border bg-foreground shadow-sm">
                    <video
                      key={currentLesson.id}
                      src={currentLesson.videoUrl}
                      controls
                      className="aspect-video w-full bg-black"
                    />
                    <div className="flex items-center justify-between px-4 py-2.5 text-xs text-slate-300">
                      <span>{currentLesson.videoTitle ?? currentLesson.title}</span>
                      <span>{currentLesson.duration}</span>
                    </div>
                  </div>
                ) : (
                  <div className="relative flex min-h-72 flex-col justify-between overflow-hidden rounded-2xl bg-foreground p-6 text-card shadow-sm sm:min-h-88">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="rounded-full bg-white/10 px-3 py-1 font-semibold">
                      Video Lesson · {currentLesson.duration}
                    </span>
                    <span>{currentLesson.moduleTitle}</span>
                  </div>

                  <div className="my-auto flex flex-col items-center py-6 text-center">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause video lesson' : 'Play video lesson'}
                      className="grid size-16 place-items-center rounded-full border border-white/40 bg-white/15 text-white transition-transform hover:scale-105"
                    >
                      {isPlaying ? <Pause className="size-7" /> : <Play className="size-7" />}
                    </button>
                    <p className="mt-4 text-sm font-semibold text-white">
                      {currentLesson.videoTitle ?? currentLesson.title}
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
                          'h-full rounded-full bg-primary transition-all duration-500',
                          isPlaying ? 'w-2/3' : 'w-1/4',
                        )}
                      />
                    </div>
                    <span>{currentLesson.duration}</span>
                  </div>
                </div>
                )
              ) : (
                <Card className="border-primary/20 bg-muted/50 p-6 sm:p-8">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                    <FileText className="size-4" />
                    <span>
                      {currentLesson.type === 'document'
                        ? 'Document & Slide Study Guide'
                        : 'Text Reading Material'}
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-foreground">{currentLesson.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {currentLesson.summary}
                  </p>
                </Card>
              )}

              {/* Lesson Title & Completion Button */}
              <Card className="p-6">
                <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">
                      {currentLesson.moduleTitle} · Lesson {selectedIndex + 1} of{' '}
                      {flatLessons.length}
                    </p>
                    <h1 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                      {currentLesson.title}
                    </h1>
                  </div>
                  <button
                    type="button"
                    disabled={isCurrentCompleted}
                    onClick={markCompletedAndAdvance}
                    className={cn(
                      'inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-xs font-semibold transition-colors',
                      isCurrentCompleted
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-primary text-primary-foreground hover:bg-primary/90',
                    )}
                  >
                    <Check className="size-4" />
                    {isCurrentCompleted ? 'Lesson Completed' : 'Mark as Completed'}
                  </button>
                </div>

                {/* Reading Notes */}
                <div className="mt-5 space-y-3 text-sm leading-relaxed text-foreground">
                  <p className="font-medium text-muted-foreground">{currentLesson.summary}</p>
                  {currentLesson.content.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>

                {/* Attached PDF / Document Resources */}
                {currentLesson.resources.length > 0 ? (
                  <div className="mt-6 border-t border-border pt-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Lesson Resources &amp; Handouts
                    </h3>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {currentLesson.resources.map((res) => (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => downloadResourceFile(res)}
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

                {/* Prev / Next Controls */}
                <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
                  <button
                    type="button"
                    disabled={selectedIndex === 0}
                    onClick={() => selectLesson(selectedIndex - 1)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-45"
                  >
                    <ArrowLeft className="size-3.5" /> Previous Lesson
                  </button>

                  <button
                    type="button"
                    disabled={selectedIndex === flatLessons.length - 1 && isCurrentCompleted}
                    onClick={() => {
                      if (!isCurrentCompleted) {
                        markCompletedAndAdvance()
                      } else if (selectedIndex < flatLessons.length - 1) {
                        selectLesson(selectedIndex + 1)
                      }
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-45"
                  >
                    {selectedIndex === flatLessons.length - 1
                      ? 'Finish Course'
                      : 'Complete & Next'}
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </Card>
            </>
          )}
        </div>

        {/* Structured Curriculum Sidebar */}
        <aside className="lg:col-span-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">Course Curriculum</h2>
              <span className="text-xs font-bold text-primary">
                {enrollment.progressPercent}%
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {completedSet.size} of {flatLessons.length} lessons completed
            </p>
            <Progress value={enrollment.progressPercent} className="mt-3" />

            <div className="mt-5 space-y-5">
              {course.modules.map((mod) => (
                <div key={mod.id}>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {mod.title}
                  </p>
                  <div className="space-y-1.5">
                    {mod.lessons.map((item) => {
                      const idx = flatLessons.findIndex((l) => l.id === item.id)
                      const isSelected = idx === selectedIndex
                      const isDone = completedSet.has(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectLesson(idx)}
                          className={cn(
                            'flex w-full items-start gap-2.5 rounded-xl p-2.5 text-left transition-colors',
                            isSelected
                              ? 'bg-muted text-primary'
                              : 'text-foreground hover:bg-muted/60',
                          )}
                        >
                          <span className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2 className="size-4 text-emerald-600" />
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
      </div>
    </div>
  )
}
