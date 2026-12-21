'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FormActionsBar } from '@/components/shared/form-actions-bar'
import { FormPageHeader } from '@/components/shared/form-page-header'
import { StudentSelectorCard } from '@/components/shared/student-selector-card'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import {
  AssessmentQuestionsBuilder,
  type DraftQuestion,
} from '@/features/admin/components/assessment-questions-builder'
import { InstitutionCourseFields } from '@/features/admin/components/institution-course-fields'
import { adminService } from '@/lib/api/services'
import type {
  Assessment,
  Course,
  Institution,
  InstructorStudentRow,
} from '@/lib/api/types'

function validateAssessmentMeta(
  courseId: string,
  title: string,
  description: string,
  studentCount: number,
  questionCount: number,
): string | null {
  if (!courseId || !title.trim() || !description.trim()) {
    return 'Course, title, and description are required.'
  }
  if (studentCount === 0) return 'Select at least one student.'
  if (questionCount === 0) return 'Add at least one question.'
  return null
}

function getFilteredCourses(courses: Course[], institutionFilter: string): Course[] {
  if (!institutionFilter) return courses
  const scoped = courses.filter((c) => c.institutionId === institutionFilter)
  return scoped.length > 0 ? scoped : courses
}

function buildInitialQuestions(assessment?: Assessment): DraftQuestion[] {
  if (assessment && assessment.questions.length > 0) {
    return assessment.questions.map((q) => ({
      key: q.id,
      type: q.type,
      prompt: q.prompt,
      options: [...q.options],
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      points: String(q.points),
    }))
  }
  return [makeEmptyQuestion('mcq')]
}

function AssessmentMetadataCard({
  institutions,
  courses,
  institutionFilter,
  courseId,
  title,
  description,
  durationMinutes,
  passingScore,
  lockedInstitutionId,
  lockedInstitutionName,
  onInstitutionChange,
  onCourseChange,
  onTitleChange,
  onDescriptionChange,
  onDurationChange,
  onPassingScoreChange,
}: {
  institutions: Institution[]
  courses: Course[]
  institutionFilter: string
  courseId: string
  title: string
  description: string
  durationMinutes: string
  passingScore: string
  lockedInstitutionId?: string
  lockedInstitutionName?: string
  onInstitutionChange: (orgId: string) => void
  onCourseChange: (courseId: string) => void
  onTitleChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onDurationChange: (value: string) => void
  onPassingScoreChange: (value: string) => void
}) {
  return (
    <Card className="space-y-5 p-6">
      <h2 className="text-base font-bold text-foreground">Assessment Metadata</h2>

      <InstitutionCourseFields
        idPrefix="aa"
        institutions={institutions}
        courses={courses}
        institutionId={institutionFilter}
        courseId={courseId}
        onInstitutionChange={onInstitutionChange}
        onCourseChange={onCourseChange}
        lockedInstitutionId={lockedInstitutionId}
        lockedInstitutionName={lockedInstitutionName}
        showCourseInstructor
      />

      <div>
        <label htmlFor="aa-title" className="mb-1.5 block text-xs font-semibold">
          Assessment Title *
        </label>
        <Input
          id="aa-title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Module 2 Knowledge Check"
          required
        />
      </div>

      <div>
        <label htmlFor="aa-desc" className="mb-1.5 block text-xs font-semibold">
          Description *
        </label>
        <Textarea
          id="aa-desc"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="What topics does this quiz evaluate?"
          className="min-h-24"
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="aa-duration" className="mb-1.5 block text-xs font-semibold">
            Duration (Minutes)
          </label>
          <Input
            id="aa-duration"
            type="number"
            min={1}
            value={durationMinutes}
            onChange={(e) => onDurationChange(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="aa-passing" className="mb-1.5 block text-xs font-semibold">
            Passing Score (%)
          </label>
          <Input
            id="aa-passing"
            type="number"
            min={1}
            max={100}
            value={passingScore}
            onChange={(e) => onPassingScoreChange(e.target.value)}
          />
        </div>
      </div>
    </Card>
  )
}

function getNextAssessmentCourseId(courses: Course[], nextOrgId: string): string | undefined {
  const nextCourse = nextOrgId
    ? courses.find((c) => c.institutionId === nextOrgId)
    : courses[0]
  return nextCourse?.id
}

function resolveAssessmentLabels(assessment?: Assessment) {
  return {
    backHref: assessment ? `/admin/assessments/${assessment.id}` : '/admin/assessments',
    backLabel: assessment ? 'Back to Assessment Details' : 'Back to Assessments',
    eyebrow: assessment ? 'Update Quiz' : 'New Quiz',
    heading: assessment ? `Edit ${assessment.title}` : 'Create Assessment',
    submitLabel: assessment ? 'Save Changes' : 'Create Assessment',
  }
}

function getInitialAssessmentDefaults(
  assessment: Assessment | undefined,
  courses: Course[],
  lockedInstitutionId?: string,
) {
  const initialCourse = assessment
    ? courses.find((c) => c.id === assessment.courseId)
    : courses[0]
  return {
    institutionId: lockedInstitutionId ?? initialCourse?.institutionId ?? '',
    courseId: assessment?.courseId ?? courses[0]?.id ?? '',
    title: assessment?.title ?? '',
    description: assessment?.description ?? '',
    durationMinutes: String(assessment?.durationMinutes ?? 10),
    passingScore: String(assessment?.passingScore ?? 70),
    studentIds: assessment?.assignedStudentIds ?? [],
  }
}

function normalizeAdminQuestions(questions: DraftQuestion[]) {
  const normalized = []
  for (let i = 0; i < questions.length; i += 1) {
    const q = questions[i]
    if (!q.prompt.trim()) {
      return { error: `Question ${i + 1} needs prompt text.` as string, data: null }
    }
    const opts =
      q.type === 'true-false'
        ? ['True', 'False']
        : q.options.map((o) => o.trim()).filter(Boolean)
    if (q.type === 'mcq' && opts.length < 2) {
      return { error: `Question ${i + 1} needs at least 2 answer options.`, data: null }
    }
    normalized.push({
      type: q.type,
      prompt: q.prompt.trim(),
      options: opts,
      correctIndex: Math.min(q.correctIndex, opts.length - 1),
      explanation: q.explanation.trim(),
      points: Math.max(1, Number(q.points) || 25),
    })
  }
  return { error: null, data: normalized }
}

function makeEmptyQuestion(type: 'mcq' | 'true-false' = 'mcq'): DraftQuestion {
  return {
    key: `dq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    prompt: '',
    options: type === 'true-false' ? ['True', 'False'] : ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
    points: '25',
  }
}

export function AdminAssessmentForm({
  assessment,
  courses,
  institutions,
  students,
  lockedInstitutionId,
  lockedInstitutionName,
}: {
  assessment?: Assessment
  courses: Course[]
  institutions: Institution[]
  students: InstructorStudentRow[]
  lockedInstitutionId?: string
  lockedInstitutionName?: string
}) {
  const router = useRouter()
  const defaults = getInitialAssessmentDefaults(assessment, courses, lockedInstitutionId)
  const labels = resolveAssessmentLabels(assessment)

  const [institutionFilter, setInstitutionFilter] = useState(defaults.institutionId)
  const [courseId, setCourseId] = useState(defaults.courseId)
  const [title, setTitle] = useState(defaults.title)
  const [description, setDescription] = useState(defaults.description)
  const [durationMinutes, setDurationMinutes] = useState(defaults.durationMinutes)
  const [passingScore, setPassingScore] = useState(defaults.passingScore)
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(defaults.studentIds)
  const [questions, setQuestions] = useState<DraftQuestion[]>(() =>
    buildInitialQuestions(assessment),
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const filteredCourses = useMemo(
    () => getFilteredCourses(courses, institutionFilter),
    [institutionFilter, courses],
  )

  function handleInstitutionChange(nextOrgId: string) {
    setInstitutionFilter(nextOrgId)
    const nextId = getNextAssessmentCourseId(courses, nextOrgId)
    if (nextId) setCourseId(nextId)
  }

  function updateQuestion(key: string, patch: Partial<DraftQuestion>) {
    setQuestions((prev) => prev.map((q) => (q.key === key ? { ...q, ...patch } : q)))
  }

  function switchQuestionType(q: DraftQuestion, nextType: 'mcq' | 'true-false') {
    if (q.type === nextType) return
    updateQuestion(q.key, {
      type: nextType,
      options: nextType === 'true-false' ? ['True', 'False'] : ['', '', '', ''],
      correctIndex: 0,
    })
  }

  function updateOption(q: DraftQuestion, optIdx: number, value: string) {
    const nextOptions = [...q.options]
    nextOptions[optIdx] = value
    updateQuestion(q.key, { options: nextOptions })
  }

  function removeQuestion(key: string) {
    setQuestions((prev) => prev.filter((q) => q.key !== key))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const metaError = validateAssessmentMeta(
      courseId,
      title,
      description,
      selectedStudentIds.length,
      questions.length,
    )
    if (metaError) {
      setError(metaError)
      return
    }

    const { error: qErr, data: normalizedQuestions } = normalizeAdminQuestions(questions)
    if (qErr || !normalizedQuestions) {
      setError(qErr ?? 'Invalid questions.')
      return
    }

    const payload = {
      courseId,
      title: title.trim(),
      description: description.trim(),
      durationMinutes: Math.max(1, Number(durationMinutes) || 10),
      passingScore: Math.min(100, Math.max(1, Number(passingScore) || 70)),
      studentIds: selectedStudentIds,
      questions: normalizedQuestions,
    }

    setSaving(true)
    try {
      const res = assessment
        ? await adminService.updateAssessment(assessment.id, payload)
        : await adminService.createAssessment(payload)
      router.push(`/admin/assessments/${res.data.id}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save assessment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <FormPageHeader
        backHref={labels.backHref}
        backLabel={labels.backLabel}
        eyebrow={labels.eyebrow}
        title={labels.heading}
        description="Build MCQ and True/False questions, set duration and pass percentage, and assign students."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <AssessmentMetadataCard
          institutions={institutions}
          courses={filteredCourses}
          institutionFilter={institutionFilter}
          courseId={courseId}
          title={title}
          description={description}
          durationMinutes={durationMinutes}
          passingScore={passingScore}
          lockedInstitutionId={lockedInstitutionId}
          lockedInstitutionName={lockedInstitutionName}
          onInstitutionChange={handleInstitutionChange}
          onCourseChange={setCourseId}
          onTitleChange={setTitle}
          onDescriptionChange={setDescription}
          onDurationChange={setDurationMinutes}
          onPassingScoreChange={setPassingScore}
        />

        <StudentSelectorCard
          students={students}
          selectedStudentIds={selectedStudentIds}
          onChange={setSelectedStudentIds}
          subtitle="Pick single or multiple students for this assessment."
        />

        <AssessmentQuestionsBuilder
          questions={questions}
          onAddQuestion={(type) => setQuestions((prev) => [...prev, makeEmptyQuestion(type)])}
          onSwitchType={switchQuestionType}
          onUpdateQuestion={updateQuestion}
          onUpdateOption={updateOption}
          onRemoveQuestion={removeQuestion}
        />

        {error ? (
          <p className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-text">
            {error}
          </p>
        ) : null}

        <FormActionsBar
          cancelHref={labels.backHref}
          saving={saving}
          submitLabel={labels.submitLabel}
        />
      </form>
    </div>
  )
}
