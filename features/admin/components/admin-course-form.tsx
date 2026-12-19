'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  FileText,
  FileUp,
  Plus,
  Trash2,
  Video,
  X,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import { adminService } from '@/lib/api/services'
import type {
  Course,
  CourseMastersBundle,
  CourseModule,
  Institution,
  Lesson,
  LessonResource,
  LessonType,
} from '@/lib/api/types'
import { cn } from '@/lib/utils'

const THUMBNAIL_PRESETS = [
  { label: 'Design', url: '/images/course-design.png' },
  { label: 'Data & Tech', url: '/images/course-data.png' },
  { label: 'Leadership', url: '/images/course-leadership.png' },
  { label: 'Writing', url: '/images/course-writing.png' },
  { label: 'Campus', url: '/images/learn-hero.png' },
]

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function readFilePreviewUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    if (file.size <= 1_500_000) {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result)
        } else {
          resolve(URL.createObjectURL(file))
        }
      }
      reader.onerror = () => resolve(URL.createObjectURL(file))
      reader.readAsDataURL(file)
      return
    }
    resolve(URL.createObjectURL(file))
  })
}

type CourseFormState = {
  title: string
  subtitle: string
  description: string
  category: string
  level: string
  institutionId: string
  instructorId: string
  duration: string
  isFree: boolean
  price: number
  image: string
  status: Course['status']
  objectives: string[]
  modules: CourseModule[]
}

function makeInitialState(
  course: Course | undefined,
  masters: CourseMastersBundle,
  institutions: Institution[],
): CourseFormState {
  if (course) {
    return {
      title: course.title,
      subtitle: course.subtitle,
      description: course.description,
      category: course.category,
      level: course.level,
      institutionId: course.institutionId ?? '',
      instructorId: course.instructorId,
      duration: course.duration,
      isFree: course.isFree,
      price: course.price,
      image: course.image,
      status: course.status,
      objectives: course.objectives.length > 0 ? [...course.objectives] : [''],
      modules: structuredClone(course.modules),
    }
  }

  return {
    title: '',
    subtitle: '',
    description: '',
    category: masters.categories[0]?.name ?? 'Design',
    level: masters.levels[0]?.name ?? 'Beginner',
    institutionId: institutions[0]?.id ?? '',
    instructorId: masters.instructors[0]?.id ?? 'inst-1',
    duration: masters.durations[0]?.name ?? '6 weeks',
    isFree: true,
    price: 0,
    image: THUMBNAIL_PRESETS[0].url,
    status: 'published',
    objectives: ['Master core concepts through structured lessons and practical exercises'],
    modules: [
      {
        id: `m-${Date.now()}`,
        title: 'Module 1 · Foundations',
        description: 'Core terminology, mindset, and guided walkthrough.',
        lessons: [
          {
            id: `l-${Date.now()}`,
            title: 'Welcome & Course Roadmap',
            duration: '08:00',
            type: 'video',
            summary: 'Introduction to course milestones and practical outcomes.',
            content: ['Welcome to the course.'],
            resources: [],
          },
        ],
      },
    ],
  }
}

export function AdminCourseForm({
  course,
  masters,
  institutions,
  lockedInstitutionId,
  lockedInstitutionName,
}: {
  course?: Course
  masters: CourseMastersBundle
  institutions: Institution[]
  lockedInstitutionId?: string
  lockedInstitutionName?: string
}) {
  const router = useRouter()
  const [formState, setFormState] = useState<CourseFormState>(() => {
    const initial = makeInitialState(course, masters, institutions)
    if (lockedInstitutionId) {
      initial.institutionId = lockedInstitutionId
    }
    return initial
  })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const backHref = course ? `/admin/courses/${course.id}` : '/admin/courses'

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setSaving(true)

    const cleanObjectives = formState.objectives.map((o) => o.trim()).filter(Boolean)

    try {
      if (course) {
        const res = await adminService.updateCourse({
          courseId: course.id,
          ...formState,
          objectives: cleanObjectives,
        })
        router.push(`/admin/courses/${res.data.id}`)
        router.refresh()
      } else {
        const res = await adminService.createCourse({
          ...formState,
          objectives: cleanObjectives,
        })
        router.push(`/admin/courses/${res.data.id}`)
        router.refresh()
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save course.')
    } finally {
      setSaving(false)
    }
  }

  function addObjective() {
    setFormState((s) => ({ ...s, objectives: [...s.objectives, ''] }))
  }

  function updateObjective(index: number, value: string) {
    setFormState((s) => ({
      ...s,
      objectives: s.objectives.map((item, idx) => (idx === index ? value : item)),
    }))
  }

  function removeObjective(index: number) {
    setFormState((s) => ({
      ...s,
      objectives: s.objectives.filter((_, idx) => idx !== index),
    }))
  }

  function addModule() {
    const num = formState.modules.length + 1
    setFormState((s) => ({
      ...s,
      modules: [
        ...s.modules,
        {
          id: `m-${Date.now()}`,
          title: `Module ${num} · New Module`,
          description: 'Module overview and hands-on lessons.',
          lessons: [
            {
              id: `l-${Date.now()}`,
              title: 'New Lesson',
              duration: '10:00',
              type: 'video',
              summary: 'Key concepts and practice exercise.',
              content: ['Lesson reading notes.'],
              resources: [],
            },
          ],
        },
      ],
    }))
  }

  function removeModule(modIdx: number) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.filter((_, idx) => idx !== modIdx),
    }))
  }

  function addLesson(modIdx: number) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, idx) =>
        idx === modIdx
          ? {
              ...mod,
              lessons: [
                ...mod.lessons,
                {
                  id: `l-${Date.now()}-${mod.lessons.length}`,
                  title: `Lesson ${mod.lessons.length + 1}`,
                  duration: '12:00',
                  type: 'video',
                  summary: 'Guided lesson summary.',
                  content: ['Lesson content notes.'],
                  resources: [],
                },
              ],
            }
          : mod,
      ),
    }))
  }

  function updateLesson(modIdx: number, lessonIdx: number, patch: Partial<Lesson>) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, mIdx) =>
        mIdx === modIdx
          ? {
              ...mod,
              lessons: mod.lessons.map((lesson, lIdx) =>
                lIdx === lessonIdx ? { ...lesson, ...patch } : lesson,
              ),
            }
          : mod,
      ),
    }))
  }

  function removeLesson(modIdx: number, lessonIdx: number) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, mIdx) =>
        mIdx === modIdx
          ? { ...mod, lessons: mod.lessons.filter((_, lIdx) => lIdx !== lessonIdx) }
          : mod,
      ),
    }))
  }

  async function handleLessonVideoUpload(modIdx: number, lessonIdx: number, file: File) {
    const url = await readFilePreviewUrl(file)
    updateLesson(modIdx, lessonIdx, {
      videoUrl: url,
      videoFileName: file.name,
      videoTitle: file.name.replace(/\.[^/.]+$/, ''),
    })
  }

  async function handleLessonResourcesUpload(
    modIdx: number,
    lessonIdx: number,
    files: FileList,
  ) {
    const newResources: LessonResource[] = []
    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
      const resType: LessonResource['type'] =
        ext === 'pdf' ? 'pdf' : ext === 'ppt' || ext === 'pptx' ? 'slides' : 'doc'
      const url = await readFilePreviewUrl(file)
      newResources.push({
        id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name,
        type: resType,
        size: formatFileSize(file.size),
        url,
      })
    }
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, mIdx) =>
        mIdx === modIdx
          ? {
              ...mod,
              lessons: mod.lessons.map((lesson, lIdx) =>
                lIdx === lessonIdx
                  ? { ...lesson, resources: [...lesson.resources, ...newResources] }
                  : lesson,
              ),
            }
          : mod,
      ),
    }))
  }

  function removeLessonResource(modIdx: number, lessonIdx: number, resourceId: string) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.map((mod, mIdx) =>
        mIdx === modIdx
          ? {
              ...mod,
              lessons: mod.lessons.map((lesson, lIdx) =>
                lIdx === lessonIdx
                  ? {
                      ...lesson,
                      resources: lesson.resources.filter((r) => r.id !== resourceId),
                    }
                  : lesson,
              ),
            }
          : mod,
      ),
    }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            {course ? 'Back to Course Details' : 'Back to Courses'}
          </Link>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-primary">
            {course ? 'Update Course' : 'New Course'}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {course ? `Edit ${course.title}` : 'Create Course'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure course metadata, institution mapping, instructor, pricing, objectives,
            and curriculum modules.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card className="space-y-5 p-6">
          <h2 className="text-base font-bold text-foreground">Basic Information</h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="c-title" className="mb-1.5 block text-xs font-semibold">
                Course Title *
              </label>
              <Input
                id="c-title"
                value={formState.title}
                onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))}
                placeholder="Product Design Systems"
                required
              />
            </div>
            <div>
              <label htmlFor="c-sub" className="mb-1.5 block text-xs font-semibold">
                Short Subtitle
              </label>
              <Input
                id="c-sub"
                value={formState.subtitle}
                onChange={(e) => setFormState((s) => ({ ...s, subtitle: e.target.value }))}
                placeholder="Design scalable components and patterns."
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lockedInstitutionId ? (
              <LockedInstitutionField
                institutionName={lockedInstitutionName ?? 'Assigned Institution'}
                label="Partner Institution"
              />
            ) : (
              <div>
                <label htmlFor="c-inst-org" className="mb-1.5 block text-xs font-semibold">
                  Partner Institution
                </label>
                <Select
                  id="c-inst-org"
                  value={formState.institutionId}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, institutionId: e.target.value }))
                  }
                  className="w-full"
                >
                  <option value="">Unassigned</option>
                  {institutions.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </Select>
              </div>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="c-inst" className="text-xs font-semibold">
                  Instructor
                </label>
                <Link
                  href="/admin/users?role=instructor"
                  className="text-[11px] font-semibold text-primary hover:underline"
                >
                  Manage
                </Link>
              </div>
              <Select
                id="c-inst"
                value={formState.instructorId}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, instructorId: e.target.value }))
                }
                className="w-full"
              >
                {course &&
                !masters.instructors.some((inst) => inst.id === formState.instructorId) ? (
                  <option value={formState.instructorId}>
                    {course.instructor} (Inactive)
                  </option>
                ) : null}
                {masters.instructors.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="c-status" className="mb-1.5 block text-xs font-semibold">
                Publish Status
              </label>
              <Select
                id="c-status"
                value={formState.status}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    status: e.target.value as Course['status'],
                  }))
                }
                className="w-full"
              >
                <option value="published">Published</option>
                <option value="review">In Review</option>
                <option value="draft">Draft</option>
              </Select>
            </div>

            <div>
              <label htmlFor="c-cat" className="mb-1.5 block text-xs font-semibold">
                Category
              </label>
              <Select
                id="c-cat"
                value={formState.category}
                onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
                className="w-full"
              >
                {masters.categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="c-lvl" className="mb-1.5 block text-xs font-semibold">
                Level
              </label>
              <Select
                id="c-lvl"
                value={formState.level}
                onChange={(e) => setFormState((s) => ({ ...s, level: e.target.value }))}
                className="w-full"
              >
                {masters.levels.map((lvl) => (
                  <option key={lvl.id} value={lvl.name}>
                    {lvl.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="c-dur" className="mb-1.5 block text-xs font-semibold">
                Duration
              </label>
              <Select
                id="c-dur"
                value={formState.duration}
                onChange={(e) => setFormState((s) => ({ ...s, duration: e.target.value }))}
                className="w-full"
              >
                {masters.durations.map((dur) => (
                  <option key={dur.id} value={dur.name}>
                    {dur.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-background/60 p-4">
              <span className="block text-xs font-semibold">Pricing</span>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFormState((s) => ({ ...s, isFree: true, price: 0 }))}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-semibold',
                    formState.isFree
                      ? 'bg-emerald-600 text-white'
                      : 'border border-border bg-card text-foreground',
                  )}
                >
                  Free Course
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormState((s) => ({
                      ...s,
                      isFree: false,
                      price: s.price > 0 ? s.price : 49,
                    }))
                  }
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-semibold',
                    !formState.isFree
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border bg-card text-foreground',
                  )}
                >
                  Paid Course
                </button>
                {!formState.isFree ? (
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                      ₹
                    </span>
                    <Input
                      type="number"
                      min={1}
                      value={formState.price}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, price: Number(e.target.value) || 1 }))
                      }
                      aria-label="Course price INR"
                      className="h-9 w-28 pl-7"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-4">
              <span className="block text-xs font-semibold">Course Thumbnail</span>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {THUMBNAIL_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setFormState((s) => ({ ...s, image: preset.url }))}
                    className={cn(
                      'rounded-full border px-3 py-1 text-xs font-semibold',
                      formState.image === preset.url
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground',
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="c-desc" className="mb-1.5 block text-xs font-semibold">
              Course Description
            </label>
            <Textarea
              id="c-desc"
              value={formState.description}
              onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
              placeholder="Describe the course overview, real projects, and learner expectations…"
              className="min-h-28"
            />
          </div>
        </Card>

        {/* Objectives */}
        <Card className="space-y-4 p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Objectives &amp; Learning Outcomes
              </h2>
              <p className="text-xs text-muted-foreground">
                Clear outcomes displayed on the public course syllabus page.
              </p>
            </div>
            <button
              type="button"
              onClick={addObjective}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-primary hover:bg-muted"
            >
              <Plus className="size-3.5" /> Add Objective
            </button>
          </div>
          <div className="space-y-2.5">
            {formState.objectives.map((obj, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  value={obj}
                  onChange={(e) => updateObjective(idx, e.target.value)}
                  placeholder={`Learning outcome ${idx + 1}`}
                />
                {formState.objectives.length > 1 ? (
                  <button
                    type="button"
                    aria-label={`Remove objective ${idx + 1}`}
                    onClick={() => removeObjective(idx)}
                    className="grid size-10 shrink-0 place-items-center rounded-xl border border-border text-muted-foreground hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </Card>

        {/* Curriculum & Modules */}
        <Card className="space-y-4 p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Course Curriculum &amp; Modules
              </h2>
              <p className="text-xs text-muted-foreground">
                Organize modules, video/text lessons, and downloadable PDF or document
                resources.
              </p>
            </div>
            <button
              type="button"
              onClick={addModule}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-primary hover:bg-muted"
            >
              <Plus className="size-3.5" /> Add Module
            </button>
          </div>

          <div className="space-y-4">
            {formState.modules.map((mod, mIdx) => (
              <div key={mod.id} className="rounded-2xl border border-border bg-muted/30 p-4">
                <div className="flex items-center gap-2">
                  <Input
                    value={mod.title}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        modules: s.modules.map((m, idx) =>
                          idx === mIdx ? { ...m, title: e.target.value } : m,
                        ),
                      }))
                    }
                    placeholder="Module title"
                    className="h-10 font-semibold"
                  />
                  {formState.modules.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove module ${mIdx + 1}`}
                      onClick={() => removeModule(mIdx)}
                      className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted-foreground hover:text-red-600"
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
                            updateLesson(mIdx, lIdx, { title: e.target.value })
                          }
                          placeholder="Lesson title"
                          className="h-9 text-xs sm:col-span-6"
                        />
                        <Select
                          value={lesson.type}
                          onChange={(e) =>
                            updateLesson(mIdx, lIdx, {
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
                              updateLesson(mIdx, lIdx, { duration: e.target.value })
                            }
                            placeholder="10:00"
                            className="h-9 text-xs"
                          />
                          {mod.lessons.length > 1 ? (
                            <button
                              type="button"
                              aria-label={`Remove lesson ${lIdx + 1}`}
                              onClick={() => removeLesson(mIdx, lIdx)}
                              className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-red-600"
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
                                if (file) {
                                  void handleLessonVideoUpload(mIdx, lIdx, file)
                                }
                              }}
                            />
                          </label>
                          <Input
                            value={lesson.videoUrl ?? ''}
                            onChange={(e) =>
                              updateLesson(mIdx, lIdx, { videoUrl: e.target.value })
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
                            updateLesson(mIdx, lIdx, { summary: e.target.value })
                          }
                          placeholder="Lesson short summary"
                          className="h-9 text-xs"
                        />
                        <Textarea
                          value={lesson.content.join('\n\n')}
                          onChange={(e) =>
                            updateLesson(mIdx, lIdx, {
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
                                  void handleLessonResourcesUpload(
                                    mIdx,
                                    lIdx,
                                    e.target.files,
                                  )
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
                                  onClick={() => removeLessonResource(mIdx, lIdx, res.id)}
                                  className="text-muted-foreground hover:text-red-600"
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
                    onClick={() => addLesson(mIdx)}
                    className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Plus className="size-3" /> Add Lesson
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {formError ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
          <Link
            href={backHref}
            className="inline-flex h-10 items-center rounded-full border border-border bg-card px-6 text-xs font-semibold text-foreground hover:bg-muted"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center rounded-full bg-primary px-7 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-60"
          >
            {saving ? 'Saving…' : course ? 'Save Changes' : 'Create Course'}
          </button>
        </div>
      </form>
    </div>
  )
}
