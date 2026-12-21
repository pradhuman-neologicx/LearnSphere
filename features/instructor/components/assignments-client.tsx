'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Plus,
  Search,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { NoticeBanner } from '@/components/shared/notice-banner'
import { PortalPageHeader } from '@/components/shared/portal-page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { CreateAssignmentModal } from '@/features/instructor/components/create-assignment-modal'
import { InstructorAssignmentCard } from '@/features/instructor/components/instructor-assignment-card'
import { adminService, instructorService } from '@/lib/api/services'
import type {
  Assignment,
  AssignmentSubmission,
  InstructorOverview,
} from '@/lib/api/types'

type FilterTab = 'all' | 'Submitted' | 'Pending' | 'Graded'

function getDefaultDueDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function computeAssignmentStats(assignments: Assignment[]) {
  let awaiting = 0
  let needsGrading = 0
  let graded = 0
  for (const assignment of assignments) {
    for (const sub of assignment.submissions ?? []) {
      if (sub.status === 'Pending') awaiting += 1
      else if (sub.status === 'Submitted') needsGrading += 1
      else if (sub.status === 'Graded') graded += 1
    }
  }
  return { totalAssignments: assignments.length, awaiting, needsGrading, graded }
}

function filterInstructorAssignments(
  assignments: Assignment[],
  activeTab: FilterTab,
  courseFilter: string,
  searchQuery: string,
): Assignment[] {
  const q = searchQuery.trim().toLowerCase()
  return assignments.filter((assignment) => {
    const subs = assignment.submissions ?? []
    if (courseFilter !== 'all' && assignment.courseId !== courseFilter) return false
    if (activeTab !== 'all' && !subs.some((s) => s.status === activeTab)) return false
    if (!q) return true
    const matchesMeta =
      assignment.title.toLowerCase().includes(q) ||
      assignment.courseTitle.toLowerCase().includes(q) ||
      assignment.instructions.toLowerCase().includes(q)
    const matchesStudent = subs.some(
      (s) =>
        s.studentName.toLowerCase().includes(q) ||
        s.studentEmail.toLowerCase().includes(q),
    )
    return matchesMeta || matchesStudent
  })
}

function validateNewAssignmentDraft({
  title,
  instructions,
  maxMarks,
  selectedCount,
}: {
  title: string
  instructions: string
  maxMarks: string
  selectedCount: number
}): string | null {
  if (!title.trim()) return 'Please enter an assignment title.'
  if (!instructions.trim()) {
    return 'Please add assignment description / instructions for students.'
  }
  const maxMarksNum = Number(maxMarks)
  if (Number.isNaN(maxMarksNum) || maxMarksNum <= 0) {
    return 'Max marks must be a positive number.'
  }
  if (selectedCount === 0) {
    return 'Please assign this assignment to at least one student.'
  }
  return null
}

function validateGradeMarks(
  rawMarks: string,
  maxMarks: number,
  studentName: string,
): { error: string | null; value: number } {
  if (rawMarks.trim() === '') {
    return {
      error: `Please enter marks (0–${maxMarks}) for ${studentName}.`,
      value: 0,
    }
  }
  const numericMarks = Number(rawMarks)
  if (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > maxMarks) {
    return { error: `Marks must be between 0 and ${maxMarks}.`, value: 0 }
  }
  return { error: null, value: numericMarks }
}

function AssignmentsFilterBar({
  stats,
  activeTab,
  courseFilter,
  searchQuery,
  courses,
  onTabChange,
  onCourseChange,
  onSearchChange,
}: {
  stats: { needsGrading: number; awaiting: number; graded: number }
  activeTab: FilterTab
  courseFilter: string
  searchQuery: string
  courses: InstructorOverview['courses']
  onTabChange: (tab: FilterTab) => void
  onCourseChange: (value: string) => void
  onSearchChange: (value: string) => void
}) {
  const tabs: Array<{ key: FilterTab; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'Submitted', label: `Needs Grading (${stats.needsGrading})` },
    { key: 'Pending', label: `Pending (${stats.awaiting})` },
    { key: 'Graded', label: `Graded (${stats.graded})` },
  ]
  return (
    <Card className="p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onTabChange(tab.key)}
              className={`h-8 rounded-full px-3.5 text-xs font-semibold transition ${
                activeTab === tab.key
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search title or student…"
              className="h-9 w-full pl-8 text-xs sm:w-56"
            />
          </div>
          <Select
            value={courseFilter}
            onChange={(e) => onCourseChange(e.target.value)}
            className="h-9 w-full text-xs sm:w-56"
          >
            <option value="all">All Courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </Card>
  )
}

function useCreateAssignmentModal({
  api,
  courses,
  students,
  onCreated,
}: {
  api: typeof adminService | typeof instructorService
  courses: InstructorOverview['courses']
  students: InstructorOverview['students']
  onCreated: (created: Assignment) => void
}) {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [newCourseId, setNewCourseId] = useState(courses[0]?.id ?? 'c1')
  const [newTitle, setNewTitle] = useState('')
  const [newInstructions, setNewInstructions] = useState('')
  const [newDueDate, setNewDueDate] = useState(getDefaultDueDate)
  const [newMaxMarks, setNewMaxMarks] = useState('100')
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])
  const [studentSearch, setStudentSearch] = useState('')
  const [createError, setCreateError] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (!isCreateOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCreateOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isCreateOpen])

  const selectedStudentIdSet = useMemo(() => new Set(selectedStudentIds), [selectedStudentIds])
  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase()
    if (!q) return students
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.courseTitle.toLowerCase().includes(q),
    )
  }, [students, studentSearch])

  function open() {
    setCreateError('')
    setNewCourseId(courses[0]?.id ?? 'c1')
    setNewTitle('')
    setNewInstructions('')
    setNewDueDate(getDefaultDueDate())
    setNewMaxMarks('100')
    setSelectedStudentIds([])
    setStudentSearch('')
    setIsCreateOpen(true)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setCreateError('')
    const validationError = validateNewAssignmentDraft({
      title: newTitle,
      instructions: newInstructions,
      maxMarks: newMaxMarks,
      selectedCount: selectedStudentIds.length,
    })
    if (validationError) {
      setCreateError(validationError)
      return
    }
    setCreating(true)
    try {
      const res = await api.createAssignment({
        courseId: newCourseId,
        title: newTitle.trim(),
        instructions: newInstructions.trim(),
        dueDate: newDueDate,
        maxMarks: Number(newMaxMarks),
        studentIds: selectedStudentIds,
      })
      onCreated(res.data)
      setIsCreateOpen(false)
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to create assignment.')
    } finally {
      setCreating(false)
    }
  }

  return {
    isCreateOpen,
    creating,
    createError,
    newCourseId,
    newTitle,
    newInstructions,
    newDueDate,
    newMaxMarks,
    studentSearch,
    selectedStudentIds,
    selectedStudentIdSet,
    filteredStudents,
    open,
    close: () => setIsCreateOpen(false),
    handleSubmit,
    setNewCourseId,
    setNewTitle,
    setNewInstructions,
    setNewDueDate,
    setNewMaxMarks,
    setStudentSearch,
    toggleStudent: (id: string) =>
      setSelectedStudentIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
      ),
    selectAllVisible: () => setSelectedStudentIds(students.map((s) => s.id)),
    clearStudents: () => setSelectedStudentIds([]),
  }
}

export function InstructorAssignmentsManager({
  data,
  mode = 'instructor',
}: {
  data: InstructorOverview
  mode?: 'instructor' | 'admin'
}) {
  const api = mode === 'admin' ? adminService : instructorService
  const [assignments, setAssignments] = useState<Assignment[]>(data.assignments)
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [courseFilter, setCourseFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  // Per-submission grading form state keyed by submission.id
  const [marksMap, setMarksMap] = useState<Record<string, string>>({})
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({})
  const [editingGradeIds, setEditingGradeIds] = useState<Record<string, boolean>>({})
  const [gradingId, setGradingId] = useState<string>('')
  const [deletingId, setDeletingId] = useState<string>('')

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const createModal = useCreateAssignmentModal({
    api,
    courses: data.courses,
    students: data.students,
    onCreated: (created) => {
      setAssignments((prev) => [created, ...prev])
      setActiveTab('all')
      setNotice({
        type: 'success',
        text: `Created "${created.title}" and assigned to ${created.submissions.length} student${created.submissions.length === 1 ? '' : 's'}.`,
      })
    },
  })

  const refreshAssignments = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const res = await api.getAssignments()
      setAssignments(res.data)
    } catch {
      // Keep current state if refresh fails transiently
    } finally {
      setRefreshing(false)
    }
  }, [api])

  // Keep Instructor view fresh when switching tabs/windows from Student Portal
  useEffect(() => {
    const onFocus = () => {
      refreshAssignments(false)
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refreshAssignments])

  const stats = useMemo(() => computeAssignmentStats(assignments), [assignments])

  const filteredAssignments = useMemo(
    () => filterInstructorAssignments(assignments, activeTab, courseFilter, searchQuery),
    [assignments, activeTab, courseFilter, searchQuery],
  )

  async function handleGradeSubmission(
    assignment: Assignment,
    submission: AssignmentSubmission,
  ) {
    setNotice(null)
    const rawMarks =
      marksMap[submission.id] ??
      (submission.marksAwarded !== undefined ? String(submission.marksAwarded) : '')
    const { error: marksError, value: numericMarks } = validateGradeMarks(
      rawMarks,
      assignment.maxMarks,
      submission.studentName,
    )
    if (marksError) {
      setNotice({ type: 'error', text: marksError })
      return
    }

    const note =
      feedbackMap[submission.id] ??
      submission.instructorFeedback ??
      'Reviewed submission—good effort and clear presentation.'

    setGradingId(submission.id)
    try {
      const res = await api.gradeAssignment({
        assignmentId: assignment.id,
        submissionId: submission.id,
        marksAwarded: numericMarks,
        instructorFeedback: note,
      })
      setAssignments((prev) =>
        prev.map((a) => (a.id === assignment.id ? res.data : a)),
      )
      setEditingGradeIds((prev) => ({ ...prev, [submission.id]: false }))
      setNotice({
        type: 'success',
        text: `Published grade (${numericMarks}/${assignment.maxMarks}) for ${submission.studentName} on "${assignment.title}".`,
      })
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to publish grade.',
      })
    } finally {
      setGradingId('')
    }
  }

  async function handleDeleteAssignment(assignment: Assignment) {
    setNotice(null)
    setDeletingId(assignment.id)
    try {
      await api.deleteAssignment(assignment.id)
      setAssignments((prev) => prev.filter((a) => a.id !== assignment.id))
      setNotice({
        type: 'success',
        text: `Deleted "${assignment.title}".`,
      })
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete assignment.',
      })
    } finally {
      setDeletingId('')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PortalPageHeader
        eyebrow={mode === 'admin' ? 'Platform Assignments Oversight' : 'Assignments & Evaluation'}
        title={mode === 'admin' ? 'Assignments' : 'Assignment Workspace'}
        description={
          mode === 'admin'
            ? 'View, create, review uploaded student files, grade, or remove assignments across all courses.'
            : 'Create assignments for single or multiple students, review uploaded files, and publish grades.'
        }
        refreshing={refreshing}
        onRefresh={() => refreshAssignments(true)}
        primaryAction={
          <button
            type="button"
            onClick={createModal.open}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition hover:bg-primary/90"
          >
            <Plus className="size-4" />
            Create Assignment
          </button>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Assignments"
          value={stats.totalAssignments}
          hint="Active across your courses"
          icon={<ClipboardCheck className="size-4" />}
        />
        <StatCard
          label="Needs Grading"
          value={stats.needsGrading}
          hint="Submitted & waiting review"
          icon={<FileText className="size-4" />}
        />
        <StatCard
          label="Awaiting Upload"
          value={stats.awaiting}
          hint="Assigned, not submitted yet"
          icon={<Clock className="size-4" />}
        />
        <StatCard
          label="Graded & Published"
          value={stats.graded}
          hint="Results visible to students"
          icon={<CheckCircle2 className="size-4" />}
        />
      </div>

      {/* Notice Banner */}
      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <AssignmentsFilterBar
        stats={stats}
        activeTab={activeTab}
        courseFilter={courseFilter}
        searchQuery={searchQuery}
        courses={data.courses}
        onTabChange={setActiveTab}
        onCourseChange={setCourseFilter}
        onSearchChange={setSearchQuery}
      />

      {/* Assignment List */}
      {filteredAssignments.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="size-6" />}
          title="No assignments match your filters"
          description="Create a new assignment for one or more students, or switch your filter tabs to view all work."
          action={
            <button
              type="button"
              onClick={createModal.open}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-4" />
              Create Assignment
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {filteredAssignments.map((task) => (
            <InstructorAssignmentCard
              key={task.id}
              task={task}
              activeTab={activeTab}
              deleting={deletingId === task.id}
              marksMap={marksMap}
              feedbackMap={feedbackMap}
              editingGradeIds={editingGradeIds}
              gradingId={gradingId}
              onDelete={(target) => void handleDeleteAssignment(target)}
              onToggleEditGrade={(subId) =>
                setEditingGradeIds((prev) => ({ ...prev, [subId]: !prev[subId] }))
              }
              onMarksChange={(subId, value) =>
                setMarksMap((prev) => ({ ...prev, [subId]: value }))
              }
              onFeedbackChange={(subId, value) =>
                setFeedbackMap((prev) => ({ ...prev, [subId]: value }))
              }
              onGrade={(target, sub) => void handleGradeSubmission(target, sub)}
            />
          ))}
        </div>
      )}

      {/* Create Assignment Modal */}
      <CreateAssignmentModal
        open={createModal.isCreateOpen}
        onClose={createModal.close}
        onSubmit={createModal.handleSubmit}
        creating={createModal.creating}
        createError={createModal.createError}
        courses={data.courses}
        students={data.students}
        filteredStudents={createModal.filteredStudents}
        selectedStudentIds={createModal.selectedStudentIds}
        selectedStudentIdSet={createModal.selectedStudentIdSet}
        newCourseId={createModal.newCourseId}
        newTitle={createModal.newTitle}
        newInstructions={createModal.newInstructions}
        newDueDate={createModal.newDueDate}
        newMaxMarks={createModal.newMaxMarks}
        studentSearch={createModal.studentSearch}
        onCourseChange={createModal.setNewCourseId}
        onTitleChange={createModal.setNewTitle}
        onInstructionsChange={createModal.setNewInstructions}
        onDueDateChange={createModal.setNewDueDate}
        onMaxMarksChange={createModal.setNewMaxMarks}
        onStudentSearchChange={createModal.setStudentSearch}
        onToggleStudent={createModal.toggleStudent}
        onSelectAllVisible={createModal.selectAllVisible}
        onClearStudents={createModal.clearStudents}
      />
    </div>
  )
}
