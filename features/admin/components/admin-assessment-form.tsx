'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, Plus, Search, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import { adminService } from '@/lib/api/services'
import type {
  Assessment,
  Course,
  Institution,
  InstructorStudentRow,
} from '@/lib/api/types'
import { cn } from '@/lib/utils'

type DraftQuestion = {
  key: string
  type: 'mcq' | 'true-false'
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  points: string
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
  const initialCourse = assessment
    ? courses.find((c) => c.id === assessment.courseId)
    : courses[0]

  const [institutionFilter, setInstitutionFilter] = useState(
    lockedInstitutionId ?? initialCourse?.institutionId ?? '',
  )
  const [courseId, setCourseId] = useState(
    assessment?.courseId ?? courses[0]?.id ?? '',
  )
  const [title, setTitle] = useState(assessment?.title ?? '')
  const [description, setDescription] = useState(assessment?.description ?? '')
  const [durationMinutes, setDurationMinutes] = useState(
    String(assessment?.durationMinutes ?? 10),
  )
  const [passingScore, setPassingScore] = useState(
    String(assessment?.passingScore ?? 70),
  )
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(
    assessment?.assignedStudentIds ?? [],
  )
  const [studentQuery, setStudentQuery] = useState('')
  const [questions, setQuestions] = useState<DraftQuestion[]>(() => {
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
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const backHref = assessment
    ? `/admin/assessments/${assessment.id}`
    : '/admin/assessments'

  const filteredCourses = useMemo(() => {
    if (!institutionFilter) return courses
    const scoped = courses.filter((c) => c.institutionId === institutionFilter)
    return scoped.length > 0 ? scoped : courses
  }, [institutionFilter, courses])

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase()
    if (!q) return students
    return students.filter((s) =>
      `${s.name} ${s.email} ${s.courseTitle}`.toLowerCase().includes(q),
    )
  }, [students, studentQuery])

  function handleInstitutionChange(nextOrgId: string) {
    setInstitutionFilter(nextOrgId)
    const nextCourse = nextOrgId
      ? courses.find((c) => c.institutionId === nextOrgId)
      : courses[0]
    if (nextCourse) setCourseId(nextCourse.id)
  }

  function toggleStudent(id: string) {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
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

    if (!courseId || !title.trim() || !description.trim()) {
      setError('Course, title, and description are required.')
      return
    }
    if (selectedStudentIds.length === 0) {
      setError('Select at least one student.')
      return
    }
    if (questions.length === 0) {
      setError('Add at least one question.')
      return
    }

    const normalizedQuestions = []
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i]
      if (!q.prompt.trim()) {
        setError(`Question ${i + 1} needs prompt text.`)
        return
      }
      const opts =
        q.type === 'true-false'
          ? ['True', 'False']
          : q.options.map((o) => o.trim()).filter(Boolean)
      if (q.type === 'mcq' && opts.length < 2) {
        setError(`Question ${i + 1} needs at least 2 answer options.`)
        return
      }
      normalizedQuestions.push({
        type: q.type,
        prompt: q.prompt.trim(),
        options: opts,
        correctIndex: Math.min(q.correctIndex, opts.length - 1),
        explanation: q.explanation.trim(),
        points: Math.max(1, Number(q.points) || 25),
      })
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
      if (assessment) {
        const res = await adminService.updateAssessment(assessment.id, payload)
        router.push(`/admin/assessments/${res.data.id}`)
        router.refresh()
      } else {
        const res = await adminService.createAssessment(payload)
        router.push(`/admin/assessments/${res.data.id}`)
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save assessment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          {assessment ? 'Back to Assessment Details' : 'Back to Assessments'}
        </Link>
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-primary">
          {assessment ? 'Update Quiz' : 'New Quiz'}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {assessment ? `Edit ${assessment.title}` : 'Create Assessment'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Build MCQ and True/False questions, set duration and pass percentage, and assign
          students.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-5 p-6">
          <h2 className="text-base font-bold text-foreground">Assessment Metadata</h2>

          <div className="grid gap-4 md:grid-cols-2">
            {lockedInstitutionId ? (
              <LockedInstitutionField
                institutionName={lockedInstitutionName ?? 'Assigned Institution'}
                label="Institution"
              />
            ) : (
              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Filter by Institution
                </label>
                <Select
                  value={institutionFilter}
                  onChange={(e) => handleInstitutionChange(e.target.value)}
                  className="w-full"
                >
                  <option value="">All Institutions</option>
                  {institutions.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </Select>
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Course *</label>
              <Select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full"
              >
                {filteredCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.instructor})
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Assessment Title *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Module 2 Knowledge Check"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Description *</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What topics does this quiz evaluate?"
              className="min-h-24"
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                Duration (Minutes)
              </label>
              <Input
                type="number"
                min={1}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Passing Score (%)</label>
              <Input
                type="number"
                min={1}
                max={100}
                value={passingScore}
                onChange={(e) => setPassingScore(e.target.value)}
              />
            </div>
          </div>
        </Card>

        {/* Assign Students */}
        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Assign Students ({selectedStudentIds.length} selected)
              </h2>
              <p className="text-xs text-muted-foreground">
                Pick single or multiple students for this assessment.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSelectedStudentIds(students.map((s) => s.id))}
                className="text-primary hover:underline"
              >
                Select All
              </button>
              {selectedStudentIds.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSelectedStudentIds([])}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>

          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Search students…"
              className="pl-10"
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredStudents.map((student) => {
              const selected = selectedStudentIds.includes(student.id)
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => toggleStudent(student.id)}
                  className={cn(
                    'flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-colors',
                    selected
                      ? 'border-primary bg-primary/8 text-foreground'
                      : 'border-border bg-card text-foreground hover:bg-muted/60',
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{student.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {student.email}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'mt-0.5 grid size-4 shrink-0 place-items-center rounded border',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card',
                    )}
                  >
                    {selected ? <Check className="size-3" /> : null}
                  </span>
                </button>
              )
            })}
          </div>
        </Card>

        {/* Questions Builder */}
        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Questions Builder ({questions.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                Add MCQ or True/False questions and select the correct answer.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuestions((prev) => [...prev, makeEmptyQuestion('mcq')])}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-primary hover:bg-muted"
              >
                <Plus className="size-3.5" /> Add MCQ
              </button>
              <button
                type="button"
                onClick={() =>
                  setQuestions((prev) => [...prev, makeEmptyQuestion('true-false')])
                }
                className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-primary hover:bg-muted"
              >
                <Plus className="size-3.5" /> Add True/False
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div
                key={q.key}
                className="space-y-3 rounded-2xl border border-border bg-muted/30 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">
                    Question {idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <Select
                      value={q.type}
                      onChange={(e) =>
                        switchQuestionType(q, e.target.value as 'mcq' | 'true-false')
                      }
                      className="h-8 rounded-full px-3 text-xs"
                    >
                      <option value="mcq">Multiple Choice</option>
                      <option value="true-false">True / False</option>
                    </Select>
                    <Input
                      type="number"
                      min={1}
                      value={q.points}
                      onChange={(e) => updateQuestion(q.key, { points: e.target.value })}
                      aria-label={`Points for question ${idx + 1}`}
                      className="h-8 w-20 text-xs"
                    />
                    <span className="text-[11px] text-muted-foreground">pts</span>
                    {questions.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeQuestion(q.key)}
                        aria-label={`Remove question ${idx + 1}`}
                        className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>

                <Textarea
                  value={q.prompt}
                  onChange={(e) => updateQuestion(q.key, { prompt: e.target.value })}
                  placeholder="Enter question text…"
                  className="min-h-18 bg-card text-sm"
                />

                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = q.correctIndex === optIdx
                    return (
                      <div
                        key={optIdx}
                        className={cn(
                          'flex items-center gap-2 rounded-xl border bg-card px-3 py-2',
                          isCorrect ? 'border-emerald-400 bg-emerald-50/40' : 'border-border',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => updateQuestion(q.key, { correctIndex: optIdx })}
                          className={cn(
                            'grid size-5 shrink-0 place-items-center rounded-full border text-[10px] font-bold',
                            isCorrect
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-border text-muted-foreground',
                          )}
                          title="Mark as correct answer"
                        >
                          {isCorrect ? <Check className="size-3" /> : optIdx + 1}
                        </button>
                        {q.type === 'true-false' ? (
                          <span className="text-xs font-semibold text-foreground">{opt}</span>
                        ) : (
                          <Input
                            value={opt}
                            onChange={(e) => updateOption(q, optIdx, e.target.value)}
                            placeholder={`Option ${optIdx + 1}`}
                            className="h-8 border-0 bg-transparent px-1 text-xs shadow-none focus-visible:ring-0"
                          />
                        )}
                      </div>
                    )
                  })}
                </div>

                <Input
                  value={q.explanation}
                  onChange={(e) => updateQuestion(q.key, { explanation: e.target.value })}
                  placeholder="Explanation shown after student submits (optional)"
                  className="h-9 bg-card text-xs"
                />
              </div>
            ))}
          </div>
        </Card>

        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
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
            {saving ? 'Saving…' : assessment ? 'Save Changes' : 'Create Assessment'}
          </button>
        </div>
      </form>
    </div>
  )
}
