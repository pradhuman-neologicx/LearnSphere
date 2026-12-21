'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Lock,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CurriculumSidebar } from '@/features/student/components/curriculum-sidebar'
import { LessonContentCard } from '@/features/student/components/lesson-content-card'
import { LessonStage } from '@/features/student/components/lesson-stage'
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
        <Card className="flex flex-wrap items-center justify-between gap-3 border-success-border bg-success-soft p-4 text-success-text">
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <Award className="size-5 shrink-0 text-success-text" />
            <span>{notice}</span>
          </div>
          <Link
            href="/student/certificates"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-success px-4 text-xs font-semibold text-white"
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
              <LessonStage
                lesson={currentLesson}
                isPlaying={isPlaying}
                onTogglePlaying={() => setIsPlaying((p) => !p)}
              />

              {/* Lesson Title & Completion Button */}
              <LessonContentCard
                lesson={currentLesson}
                selectedIndex={selectedIndex}
                totalLessons={flatLessons.length}
                isCompleted={isCurrentCompleted}
                onMarkCompleted={markCompletedAndAdvance}
                onDownloadResource={downloadResourceFile}
                onSelectLesson={selectLesson}
              />
            </>
          )}
        </div>

        {/* Structured Curriculum Sidebar */}
        <CurriculumSidebar
          course={course}
          flatLessons={flatLessons}
          completedSet={completedSet}
          progressPercent={enrollment.progressPercent}
          selectedIndex={selectedIndex}
          onSelectLesson={selectLesson}
        />
      </div>
    </div>
  )
}
