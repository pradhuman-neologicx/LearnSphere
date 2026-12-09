'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  FileText,
  GraduationCap,
  PlayCircle,
  Star,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { studentService } from '@/lib/api/services'
import type { Course, InstructorSummary } from '@/lib/api/types'

export function CourseDetailClient({
  course,
  instructor,
  isStudentLoggedIn,
  initialEnrolled,
}: {
  course: Course
  instructor: InstructorSummary | null
  isStudentLoggedIn: boolean
  initialEnrolled: boolean
}) {
  const router = useRouter()
  const [isEnrolled, setIsEnrolled] = useState(initialEnrolled)
  const [enrolling, setEnrolling] = useState(false)
  const [openModuleId, setOpenModuleId] = useState<string>(course.modules[0]?.id ?? '')
  const [feedback, setFeedback] = useState('')

  async function handleEnroll() {
    if (!isStudentLoggedIn) {
      router.push('/login?role=student')
      return
    }
    if (isEnrolled) {
      router.push(`/student/courses/${course.slug}`)
      return
    }
    setEnrolling(true)
    setFeedback('')
    try {
      await studentService.enrollInCourse(course.id)
      setIsEnrolled(true)
      setFeedback('Enrolled! Opening your learning workspace…')
      window.setTimeout(() => router.push(`/student/courses/${course.slug}`), 600)
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Unable to enrol right now.')
    } finally {
      setEnrolling(false)
    }
  }

  return (
    <>
      {/* Hero Banner */}
      <section className="py-6 sm:py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-muted/70 p-6 sm:p-10">
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="size-3.5" /> Back to course catalog
            </Link>

            <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{course.category}</Badge>
                  <Badge variant="outline">{course.level}</Badge>
                  <Badge variant={course.isFree ? 'success' : 'accent'}>
                    {course.priceLabel}
                  </Badge>
                </div>

                <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                  {course.title}
                </h1>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {course.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                    <Star className="size-4 fill-accent text-accent" />
                    {course.rating} ({course.reviewsCount} reviews)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-4 text-primary" /> {course.students} learners
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="size-4 text-primary" /> {course.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="size-4 text-primary" /> {course.totalLessons} lessons
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={enrolling}
                    onClick={handleEnroll}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {enrolling
                      ? 'Enrolling…'
                      : !isStudentLoggedIn
                        ? course.isFree
                          ? 'Sign in to Enrol Free'
                          : `Sign in to Enrol · ${course.priceLabel}`
                        : isEnrolled
                          ? 'Continue in Student App'
                          : course.isFree
                            ? 'Enrol for Free'
                            : `Enrol Now · ${course.priceLabel}`}
                    <ArrowRight className="size-4" />
                  </button>
                  {isStudentLoggedIn ? (
                    <Link
                      href="/student/courses"
                      className="inline-flex h-12 items-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground hover:bg-background"
                    >
                      My Enrolled Courses
                    </Link>
                  ) : (
                    <Link
                      href="/register"
                      className="inline-flex h-12 items-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground hover:bg-background"
                    >
                      Create Free Account
                    </Link>
                  )}
                </div>

                {feedback ? (
                  <p className="mt-3 text-xs font-semibold text-primary" role="status">
                    {feedback}
                  </p>
                ) : null}
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  <Image
                    src={course.image}
                    alt={course.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Details */}
      <section className="py-10 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              {/* Objectives & Outcomes */}
              <Card className="p-6 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Learning Outcomes
                </p>
                <h2 className="mt-1.5 text-xl font-bold text-foreground">
                  What you&apos;ll achieve in this course
                </h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {course.objectives.map((objective) => (
                    <li
                      key={objective}
                      className="flex items-start gap-2.5 rounded-xl bg-muted/60 p-3.5 text-sm text-foreground"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              {/* Structured Curriculum */}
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
                          onClick={() => setOpenModuleId(isOpen ? '' : mod.id)}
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
            </div>

            {/* Sidebar Info */}
            <div className="space-y-6 lg:col-span-5">
              {/* Instructor Card */}
              <Card className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Your Instructor
                </p>
                <div className="mt-4 flex items-center gap-3.5">
                  <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-primary/10 text-base font-bold text-primary">
                    {instructor?.avatarInitials ?? course.instructor.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-foreground">{course.instructor}</h3>
                    <p className="text-xs text-muted-foreground">{course.instructorTitle}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {instructor?.bio ??
                    'Experienced educator focused on practical workflows, constructive critique, and real-world portfolio outcomes.'}
                </p>
                <div className="mt-4 flex gap-4 border-t border-border pt-4 text-xs font-medium text-muted-foreground">
                  <span>{instructor?.studentsCount ?? course.students} learners taught</span>
                  <span>{instructor?.coursesCount ?? 2} courses on LearnSphere</span>
                </div>
              </Card>

              {/* Enrolment Summary Card */}
              <Card className="border-primary/25 bg-muted/40 p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-muted-foreground">Course Access</span>
                  <span className="text-2xl font-bold text-foreground">{course.priceLabel}</span>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-foreground">
                  <li className="flex items-center gap-2">
                    <GraduationCap className="size-4 text-primary" /> Verified PDF certificate on
                    completion
                  </li>
                  <li className="flex items-center gap-2">
                    <BookOpen className="size-4 text-primary" /> Video, text &amp; downloadable PDF
                    resources
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock3 className="size-4 text-primary" /> Self-paced + live cohort workshops
                  </li>
                </ul>
                <button
                  type="button"
                  disabled={enrolling}
                  onClick={handleEnroll}
                  className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
                >
                  {!isStudentLoggedIn
                    ? 'Sign in to Start Learning'
                    : isEnrolled
                      ? 'Go to Course Player'
                      : 'Start Learning Now'}
                  <ArrowRight className="size-4" />
                </button>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
