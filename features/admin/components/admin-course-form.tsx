'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FormActionsBar } from '@/components/shared/form-actions-bar'
import { FormPageHeader } from '@/components/shared/form-page-header'
import {
  CourseBasicInfoCard,
  type CourseBasicFormState as CourseFormState,
} from '@/features/admin/components/course-basic-info-card'
import { CourseCurriculumEditor } from '@/features/admin/components/course-curriculum-editor'
import { CourseObjectivesCard } from '@/features/admin/components/course-objectives-card'
import { adminService } from '@/lib/api/services'
import type {
  Course,
  CourseMastersBundle,
  CourseModule,
  Institution,
  Lesson,
  LessonResource,
} from '@/lib/api/types'

function addModuleToModules(modules: CourseModule[]): CourseModule[] {
  const num = modules.length + 1
  return [
    ...modules,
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
  ]
}

function addLessonToModules(modules: CourseModule[], modIdx: number): CourseModule[] {
  return modules.map((mod, idx) =>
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
  )
}

function patchLessonInModules(
  modules: CourseModule[],
  modIdx: number,
  lessonIdx: number,
  patch: Partial<Lesson>,
): CourseModule[] {
  return modules.map((mod, mIdx) =>
    mIdx === modIdx
      ? {
          ...mod,
          lessons: mod.lessons.map((lesson, lIdx) =>
            lIdx === lessonIdx ? { ...lesson, ...patch } : lesson,
          ),
        }
      : mod,
  )
}

function removeLessonFromModules(
  modules: CourseModule[],
  modIdx: number,
  lessonIdx: number,
): CourseModule[] {
  return modules.map((mod, mIdx) =>
    mIdx === modIdx
      ? { ...mod, lessons: mod.lessons.filter((_, lIdx) => lIdx !== lessonIdx) }
      : mod,
  )
}

function appendResourcesToModules(
  modules: CourseModule[],
  modIdx: number,
  lessonIdx: number,
  newResources: LessonResource[],
): CourseModule[] {
  return modules.map((mod, mIdx) =>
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
  )
}

function removeResourceFromModules(
  modules: CourseModule[],
  modIdx: number,
  lessonIdx: number,
  resourceId: string,
): CourseModule[] {
  return modules.map((mod, mIdx) =>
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
  )
}

async function buildLessonResources(files: FileList): Promise<LessonResource[]> {
  return Promise.all(
    Array.from(files).map(async (file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
      const resType: LessonResource['type'] =
        ext === 'pdf' ? 'pdf' : ext === 'ppt' || ext === 'pptx' ? 'slides' : 'doc'
      const url = await readFilePreviewUrl(file)
      return {
        id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name,
        type: resType,
        size: formatFileSize(file.size),
        url,
      }
    }),
  )
}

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
    image: '/images/course-design.png',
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
  const objectiveKeySeq = useRef(0)
  const [objectiveKeys, setObjectiveKeys] = useState<string[]>(() =>
    formState.objectives.map((_, idx) => `obj-init-${idx}`),
  )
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
    objectiveKeySeq.current += 1
    const nextKey = `obj-${objectiveKeySeq.current}`
    setObjectiveKeys((keys) => [...keys, nextKey])
    setFormState((s) => ({ ...s, objectives: [...s.objectives, ''] }))
  }

  function updateObjective(index: number, value: string) {
    setFormState((s) => ({
      ...s,
      objectives: s.objectives.map((item, idx) => (idx === index ? value : item)),
    }))
  }

  function removeObjective(index: number) {
    setObjectiveKeys((keys) => keys.filter((_, idx) => idx !== index))
    setFormState((s) => ({
      ...s,
      objectives: s.objectives.filter((_, idx) => idx !== index),
    }))
  }

  function addModule() {
    setFormState((s) => ({ ...s, modules: addModuleToModules(s.modules) }))
  }

  function removeModule(modIdx: number) {
    setFormState((s) => ({
      ...s,
      modules: s.modules.filter((_, idx) => idx !== modIdx),
    }))
  }

  function addLesson(modIdx: number) {
    setFormState((s) => ({ ...s, modules: addLessonToModules(s.modules, modIdx) }))
  }

  function updateLesson(modIdx: number, lessonIdx: number, patch: Partial<Lesson>) {
    setFormState((s) => ({
      ...s,
      modules: patchLessonInModules(s.modules, modIdx, lessonIdx, patch),
    }))
  }

  function removeLesson(modIdx: number, lessonIdx: number) {
    setFormState((s) => ({
      ...s,
      modules: removeLessonFromModules(s.modules, modIdx, lessonIdx),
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
    const newResources = await buildLessonResources(files)
    setFormState((s) => ({
      ...s,
      modules: appendResourcesToModules(s.modules, modIdx, lessonIdx, newResources),
    }))
  }

  function removeLessonResource(modIdx: number, lessonIdx: number, resourceId: string) {
    setFormState((s) => ({
      ...s,
      modules: removeResourceFromModules(s.modules, modIdx, lessonIdx, resourceId),
    }))
  }

  return (
    <div className="space-y-6">
      <FormPageHeader
        backHref={backHref}
        backLabel={course ? 'Back to Course Details' : 'Back to Courses'}
        eyebrow={course ? 'Update Course' : 'New Course'}
        title={course ? `Edit ${course.title}` : 'Create Course'}
        description="Configure course metadata, institution mapping, instructor, pricing, objectives, and curriculum modules."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <CourseBasicInfoCard
          course={course}
          formState={formState}
          masters={masters}
          institutions={institutions}
          lockedInstitutionId={lockedInstitutionId}
          lockedInstitutionName={lockedInstitutionName}
          onPatch={setFormState}
        />

        <CourseObjectivesCard
          objectives={formState.objectives}
          objectiveKeys={objectiveKeys}
          onAddObjective={addObjective}
          onUpdateObjective={updateObjective}
          onRemoveObjective={removeObjective}
        />

        <CourseCurriculumEditor
          modules={formState.modules}
          onAddModule={addModule}
          onRemoveModule={removeModule}
          onUpdateModuleTitle={(modIdx, title) =>
            setFormState((s) => ({
              ...s,
              modules: s.modules.map((m, idx) =>
                idx === modIdx ? { ...m, title } : m,
              ),
            }))
          }
          onAddLesson={addLesson}
          onUpdateLesson={updateLesson}
          onRemoveLesson={removeLesson}
          onVideoUpload={(modIdx, lessonIdx, file) => {
            void handleLessonVideoUpload(modIdx, lessonIdx, file)
          }}
          onResourcesUpload={(modIdx, lessonIdx, files) => {
            void handleLessonResourcesUpload(modIdx, lessonIdx, files)
          }}
          onRemoveResource={removeLessonResource}
        />

        {formError ? (
          <p className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-text">
            {formError}
          </p>
        ) : null}

        <FormActionsBar
          cancelHref={backHref}
          saving={saving}
          submitLabel={course ? 'Save Changes' : 'Create Course'}
        />
      </form>
    </div>
  )
}
