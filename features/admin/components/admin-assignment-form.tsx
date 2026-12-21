'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FormActionsBar } from '@/components/shared/form-actions-bar'
import { FormPageHeader } from '@/components/shared/form-page-header'
import { StudentSelectorCard } from '@/components/shared/student-selector-card'
import { Card } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Input, Textarea } from '@/components/ui/input'
import { InstitutionCourseFields } from '@/features/admin/components/institution-course-fields'
import { adminService } from '@/lib/api/services'
import type {
  Assignment,
  Course,
  Institution,
  InstructorStudentRow,
} from '@/lib/api/types'
import { toIsoDateString } from '@/lib/date-utils'

function getFilteredCourses(courses: Course[], institutionFilter: string): Course[] {
  if (!institutionFilter) return courses
  const scoped = courses.filter((c) => c.institutionId === institutionFilter)
  return scoped.length > 0 ? scoped : courses
}

function getNextCourseId(courses: Course[], nextOrgId: string): string | undefined {
  const nextCourse = nextOrgId
    ? courses.find((c) => c.institutionId === nextOrgId)
    : courses[0]
  return nextCourse?.id
}

function getAssignmentSubmitLabel(saving: boolean, isEditing: boolean): string {
  if (saving) return 'Saving…'
  return isEditing ? 'Save Changes' : 'Create Assignment'
}

function getAssignmentEyebrow(isEditing: boolean): string {
  return isEditing ? 'Update Assignment' : 'New Assignment'
}

function AssignmentDetailsCard({
  institutions,
  courses,
  institutionId,
  courseId,
  title,
  instructions,
  dueDateIso,
  maxMarks,
  lockedInstitutionId,
  lockedInstitutionName,
  onInstitutionChange,
  onCourseChange,
  onTitleChange,
  onInstructionsChange,
  onDueDateChange,
  onMaxMarksChange,
}: {
  institutions: Institution[]
  courses: Course[]
  institutionId: string
  courseId: string
  title: string
  instructions: string
  dueDateIso: string
  maxMarks: string
  lockedInstitutionId?: string
  lockedInstitutionName?: string
  onInstitutionChange: (orgId: string) => void
  onCourseChange: (courseId: string) => void
  onTitleChange: (value: string) => void
  onInstructionsChange: (value: string) => void
  onDueDateChange: (value: string) => void
  onMaxMarksChange: (value: string) => void
}) {
  return (
    <Card className="space-y-5 p-6">
      <h2 className="text-base font-bold text-foreground">Assignment Details</h2>

      <InstitutionCourseFields
        idPrefix="asg"
        institutions={institutions}
        courses={courses}
        institutionId={institutionId}
        courseId={courseId}
        onInstitutionChange={onInstitutionChange}
        onCourseChange={onCourseChange}
        lockedInstitutionId={lockedInstitutionId}
        lockedInstitutionName={lockedInstitutionName}
        showCourseInstructor
      />

      <div>
        <label htmlFor="asg-title" className="mb-1.5 block text-xs font-semibold">
          Assignment Title *
        </label>
        <Input
          id="asg-title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Usability Synthesis & Wireframe Critique"
          required
        />
      </div>

      <div>
        <label htmlFor="asg-instructions" className="mb-1.5 block text-xs font-semibold">
          Description &amp; Instructions *
        </label>
        <Textarea
          id="asg-instructions"
          value={instructions}
          onChange={(e) => onInstructionsChange(e.target.value)}
          placeholder="Explain deliverables, expected format (PDF/DOCX), evaluation criteria…"
          className="min-h-28"
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="asg-due" className="mb-1.5 block text-xs font-semibold">
            Due Date
          </label>
          <DatePicker id="asg-due" value={dueDateIso} onChange={onDueDateChange} />
        </div>
        <div>
          <label htmlFor="asg-marks" className="mb-1.5 block text-xs font-semibold">
            Max Marks *
          </label>
          <Input
            id="asg-marks"
            type="number"
            min={1}
            value={maxMarks}
            onChange={(e) => onMaxMarksChange(e.target.value)}
            required
          />
        </div>
      </div>
    </Card>
  )
}

function validateAssignmentInput(
  courseId: string,
  title: string,
  instructions: string,
  marksNum: number,
  studentCount: number,
): string | null {
  if (!courseId || !title.trim() || !instructions.trim()) {
    return 'Course, title, and instructions are required.'
  }
  if (Number.isNaN(marksNum) || marksNum <= 0) {
    return 'Max marks must be a positive number.'
  }
  if (studentCount === 0) {
    return 'Select at least one student to assign this assignment to.'
  }
  return null
}

function parseDueDateToIso(dueDate?: string): string {
  if (!dueDate || dueDate === 'TBD') {
    const d = new Date()
    d.setDate(d.getDate() + 7)
    return toIsoDateString(d)
  }
  const parsed = new Date(dueDate)
  if (Number.isNaN(parsed.getTime())) {
    const d = new Date()
    d.setDate(d.getDate() + 7)
    return toIsoDateString(d)
  }
  return toIsoDateString(parsed)
}

export function AdminAssignmentForm({
  assignment,
  courses,
  institutions,
  students,
  lockedInstitutionId,
  lockedInstitutionName,
}: {
  assignment?: Assignment
  courses: Course[]
  institutions: Institution[]
  students: InstructorStudentRow[]
  lockedInstitutionId?: string
  lockedInstitutionName?: string
}) {
  const router = useRouter()
  const initialCourse = assignment
    ? courses.find((c) => c.id === assignment.courseId)
    : courses[0]

  const [institutionFilter, setInstitutionFilter] = useState(
    lockedInstitutionId ?? initialCourse?.institutionId ?? '',
  )
  const [courseId, setCourseId] = useState(
    assignment?.courseId ?? courses[0]?.id ?? '',
  )
  const [title, setTitle] = useState(assignment?.title ?? '')
  const [instructions, setInstructions] = useState(assignment?.instructions ?? '')
  const [dueDateIso, setDueDateIso] = useState(() =>
    parseDueDateToIso(assignment?.dueDate),
  )
  const [maxMarks, setMaxMarks] = useState(String(assignment?.maxMarks ?? 100))
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(
    assignment?.assignedStudentIds ?? [],
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const backHref = assignment
    ? `/admin/assignments/${assignment.id}`
    : '/admin/assignments'

  const filteredCourses = useMemo(
    () => getFilteredCourses(courses, institutionFilter),
    [institutionFilter, courses],
  )

  function handleInstitutionChange(nextOrgId: string) {
    setInstitutionFilter(nextOrgId)
    const nextId = getNextCourseId(courses, nextOrgId)
    if (nextId) setCourseId(nextId)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const marksNum = Number(maxMarks)
    const validationError = validateAssignmentInput(
      courseId,
      title,
      instructions,
      marksNum,
      selectedStudentIds.length,
    )
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)
    try {
      const payload = {
        courseId,
        title: title.trim(),
        instructions: instructions.trim(),
        dueDate: dueDateIso,
        maxMarks: marksNum,
        studentIds: selectedStudentIds,
      }
      const res = assignment
        ? await adminService.updateAssignment(assignment.id, payload)
        : await adminService.createAssignment(payload)
      router.push(`/admin/assignments/${res.data.id}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save assignment.')
    } finally {
      setSaving(false)
    }
  }

  const isEditing = Boolean(assignment)

  return (
    <div className="space-y-6">
      <FormPageHeader
        backHref={backHref}
        backLabel={isEditing ? 'Back to Assignment Details' : 'Back to Assignments'}
        eyebrow={getAssignmentEyebrow(isEditing)}
        title={assignment ? `Edit ${assignment.title}` : 'Create Assignment'}
        description="Configure assignment instructions, deadline, max marks, and assign single or multiple students."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <AssignmentDetailsCard
          institutions={institutions}
          courses={filteredCourses}
          institutionId={institutionFilter}
          courseId={courseId}
          title={title}
          instructions={instructions}
          dueDateIso={dueDateIso}
          maxMarks={maxMarks}
          lockedInstitutionId={lockedInstitutionId}
          lockedInstitutionName={lockedInstitutionName}
          onInstitutionChange={handleInstitutionChange}
          onCourseChange={setCourseId}
          onTitleChange={setTitle}
          onInstructionsChange={setInstructions}
          onDueDateChange={setDueDateIso}
          onMaxMarksChange={setMaxMarks}
        />

        <StudentSelectorCard
          students={students}
          selectedStudentIds={selectedStudentIds}
          onChange={setSelectedStudentIds}
          subtitle="Select single or multiple learners to receive this assignment."
        />

        {error ? (
          <p className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-text">
            {error}
          </p>
        ) : null}

        <FormActionsBar
          cancelHref={backHref}
          saving={saving}
          submitLabel={getAssignmentSubmitLabel(false, isEditing)}
        />
      </form>
    </div>
  )
}
