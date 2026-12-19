'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, Search } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { DatePicker, toIsoDateString } from '@/components/ui/date-picker'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import { adminService } from '@/lib/api/services'
import type {
  Assignment,
  Course,
  Institution,
  InstructorStudentRow,
} from '@/lib/api/types'
import { cn } from '@/lib/utils'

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
  const [studentQuery, setStudentQuery] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const backHref = assignment
    ? `/admin/assignments/${assignment.id}`
    : '/admin/assignments'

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

  function toggleStudent(id: string) {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  function handleInstitutionChange(nextOrgId: string) {
    setInstitutionFilter(nextOrgId)
    const nextCourse = nextOrgId
      ? courses.find((c) => c.institutionId === nextOrgId)
      : courses[0]
    if (nextCourse) setCourseId(nextCourse.id)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const marksNum = Number(maxMarks)
    if (!courseId || !title.trim() || !instructions.trim()) {
      setError('Course, title, and instructions are required.')
      return
    }
    if (Number.isNaN(marksNum) || marksNum <= 0) {
      setError('Max marks must be a positive number.')
      return
    }
    if (selectedStudentIds.length === 0) {
      setError('Select at least one student to assign this assignment to.')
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
      if (assignment) {
        const res = await adminService.updateAssignment(assignment.id, payload)
        router.push(`/admin/assignments/${res.data.id}`)
        router.refresh()
      } else {
        const res = await adminService.createAssignment(payload)
        router.push(`/admin/assignments/${res.data.id}`)
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save assignment.')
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
          {assignment ? 'Back to Assignment Details' : 'Back to Assignments'}
        </Link>
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-primary">
          {assignment ? 'Update Assignment' : 'New Assignment'}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {assignment ? `Edit ${assignment.title}` : 'Create Assignment'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure assignment instructions, deadline, max marks, and assign single or
          multiple students.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-5 p-6">
          <h2 className="text-base font-bold text-foreground">Assignment Details</h2>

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
            <label className="mb-1.5 block text-xs font-semibold">Assignment Title *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Usability Synthesis & Wireframe Critique"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Description &amp; Instructions *
            </label>
            <Textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Explain deliverables, expected format (PDF/DOCX), evaluation criteria…"
              className="min-h-28"
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Due Date</label>
              <DatePicker value={dueDateIso} onChange={setDueDateIso} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Max Marks *</label>
              <Input
                type="number"
                min={1}
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                required
              />
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Assign Students ({selectedStudentIds.length} selected)
              </h2>
              <p className="text-xs text-muted-foreground">
                Select single or multiple learners to receive this assignment.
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
            {saving ? 'Saving…' : assignment ? 'Save Changes' : 'Create Assignment'}
          </button>
        </div>
      </form>
    </div>
  )
}
