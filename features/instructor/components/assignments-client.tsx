'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { API_BASE_URL, API_ENDPOINTS } from '@/lib/api/config'
import { adminService, instructorService } from '@/lib/api/services'
import type {
  Assignment,
  AssignmentSubmission,
  InstructorOverview,
} from '@/lib/api/types'

type FilterTab = 'all' | 'Submitted' | 'Pending' | 'Graded'

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function getDefaultDueDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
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

  // Create Assignment modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [newCourseId, setNewCourseId] = useState(data.courses[0]?.id ?? 'c1')
  const [newTitle, setNewTitle] = useState('')
  const [newInstructions, setNewInstructions] = useState('')
  const [newDueDate, setNewDueDate] = useState(getDefaultDueDate)
  const [newMaxMarks, setNewMaxMarks] = useState('100')
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])
  const [studentSearch, setStudentSearch] = useState('')
  const [createError, setCreateError] = useState('')
  const [creating, setCreating] = useState(false)

  const refreshAssignments = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const res = await api.getAssignments()
      setAssignments(res.data)
    } catch {
      // Keep current state if refresh fails transiently
    } finally {
      if (showSpinner) setRefreshing(false)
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

  useEffect(() => {
    if (!isCreateOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCreateOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isCreateOpen])

  const stats = useMemo(() => {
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
    return {
      totalAssignments: assignments.length,
      awaiting,
      needsGrading,
      graded,
    }
  }, [assignments])

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return assignments.filter((assignment) => {
      const subs = assignment.submissions ?? []
      if (courseFilter !== 'all' && assignment.courseId !== courseFilter) return false
      if (activeTab !== 'all' && !subs.some((s) => s.status === activeTab)) {
        return false
      }
      if (q) {
        const matchesMeta =
          assignment.title.toLowerCase().includes(q) ||
          assignment.courseTitle.toLowerCase().includes(q) ||
          assignment.instructions.toLowerCase().includes(q)
        const matchesStudent = subs.some(
          (s) =>
            s.studentName.toLowerCase().includes(q) ||
            s.studentEmail.toLowerCase().includes(q),
        )
        if (!matchesMeta && !matchesStudent) return false
      }
      return true
    })
  }, [assignments, activeTab, courseFilter, searchQuery])

  const filteredStudentsForModal = useMemo(() => {
    const q = studentSearch.trim().toLowerCase()
    if (!q) return data.students
    return data.students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.courseTitle.toLowerCase().includes(q),
    )
  }, [data.students, studentSearch])

  function openCreateModal() {
    setCreateError('')
    setNewCourseId(data.courses[0]?.id ?? 'c1')
    setNewTitle('')
    setNewInstructions('')
    setNewDueDate(getDefaultDueDate())
    setNewMaxMarks('100')
    setSelectedStudentIds([])
    setStudentSearch('')
    setIsCreateOpen(true)
  }

  function toggleStudentSelection(studentId: string) {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId],
    )
  }

  function selectAllVisibleStudents() {
    const allIds = data.students.map((s) => s.id)
    setSelectedStudentIds(allIds)
  }

  async function handleCreateAssignment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setCreateError('')

    if (!newTitle.trim()) {
      setCreateError('Please enter an assignment title.')
      return
    }
    if (!newInstructions.trim()) {
      setCreateError('Please add assignment description / instructions for students.')
      return
    }
    const maxMarksNum = Number(newMaxMarks)
    if (Number.isNaN(maxMarksNum) || maxMarksNum <= 0) {
      setCreateError('Max marks must be a positive number.')
      return
    }
    if (selectedStudentIds.length === 0) {
      setCreateError('Please assign this assignment to at least one student.')
      return
    }

    setCreating(true)
    try {
      const res = await api.createAssignment({
        courseId: newCourseId,
        title: newTitle.trim(),
        instructions: newInstructions.trim(),
        dueDate: newDueDate,
        maxMarks: maxMarksNum,
        studentIds: selectedStudentIds,
      })
      setAssignments((prev) => [res.data, ...prev])
      setIsCreateOpen(false)
      setActiveTab('all')
      setNotice({
        type: 'success',
        text: `Created "${res.data.title}" and assigned to ${res.data.submissions.length} student${res.data.submissions.length === 1 ? '' : 's'}.`,
      })
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to create assignment.')
    } finally {
      setCreating(false)
    }
  }

  async function handleGradeSubmission(
    assignment: Assignment,
    submission: AssignmentSubmission,
  ) {
    setNotice(null)
    const rawMarks =
      marksMap[submission.id] ??
      (submission.marksAwarded !== undefined ? String(submission.marksAwarded) : '')
    if (rawMarks.trim() === '') {
      setNotice({
        type: 'error',
        text: `Please enter marks (0–${assignment.maxMarks}) for ${submission.studentName}.`,
      })
      return
    }
    const numericMarks = Number(rawMarks)
    if (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > assignment.maxMarks) {
      setNotice({
        type: 'error',
        text: `Marks must be between 0 and ${assignment.maxMarks}.`,
      })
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            {mode === 'admin' ? 'Platform Assignments Oversight' : 'Assignments & Evaluation'}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {mode === 'admin' ? 'Assignments' : 'Assignment Workspace'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === 'admin'
              ? 'View, create, review uploaded student files, grade, or remove assignments across all courses.'
              : 'Create assignments for single or multiple students, review uploaded files, and publish grades.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => refreshAssignments(true)}
            disabled={refreshing}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw className={`size-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition hover:bg-primary/90"
          >
            <Plus className="size-4" />
            Create Assignment
          </button>
        </div>
      </div>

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
      {notice ? (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-xs font-semibold ${
            notice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
          role="status"
        >
          <span className="flex items-center gap-2">
            {notice.type === 'success' ? (
              <CheckCircle2 className="size-4 shrink-0" />
            ) : (
              <AlertCircle className="size-4 shrink-0" />
            )}
            {notice.text}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded-full p-1 opacity-70 hover:opacity-100"
            aria-label="Dismiss notice"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'Submitted', label: `Needs Grading (${stats.needsGrading})` },
                { key: 'Pending', label: `Pending (${stats.awaiting})` },
                { key: 'Graded', label: `Graded (${stats.graded})` },
              ] as Array<{ key: FilterTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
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
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or student…"
                className="h-9 w-full pl-8 text-xs sm:w-56"
              />
            </div>
            <Select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="h-9 w-full text-xs sm:w-56"
            >
              <option value="all">All Courses</option>
              {data.courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Assignment List */}
      {filteredAssignments.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="size-6" />}
          title="No assignments match your filters"
          description="Create a new assignment for one or more students, or switch your filter tabs to view all work."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-4" />
              Create Assignment
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {filteredAssignments.map((task) => {
            const submissions = task.submissions ?? []
            const totalAssigned = submissions.length
            const submittedCount = submissions.filter(
              (s) => s.status === 'Submitted' || s.status === 'Graded',
            ).length
            const gradedCount = submissions.filter((s) => s.status === 'Graded').length
            const visibleSubmissions =
              activeTab === 'all'
                ? submissions
                : submissions.filter((s) => s.status === activeTab)

            return (
              <Card key={task.id} className="overflow-hidden p-0">
                {/* Assignment Header */}
                <div className="border-b border-border bg-muted/25 p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{task.courseTitle}</Badge>
                        <Badge variant="outline" className="gap-1">
                          <Users className="size-3" />
                          {totalAssigned} Student{totalAssigned === 1 ? '' : 's'}
                        </Badge>
                        <Badge variant="default">
                          {submittedCount}/{totalAssigned} Submitted
                        </Badge>
                        {gradedCount > 0 ? (
                          <Badge variant="success">
                            {gradedCount}/{totalAssigned} Graded
                          </Badge>
                        ) : null}
                      </div>
                      <h2 className="mt-2.5 text-lg font-bold text-foreground">{task.title}</h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {task.instructions}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-start gap-3">
                      <div className="text-left text-xs text-muted-foreground sm:text-right">
                        <p className="inline-flex items-center gap-1 sm:justify-end">
                          <CalendarDays className="size-3.5 text-primary" />
                          Due: <strong className="text-foreground">{task.dueDate}</strong>
                        </p>
                        <p className="mt-1">
                          Max marks: <strong className="text-foreground">{task.maxMarks}</strong>
                        </p>
                        <p className="mt-1 text-[11px]">Assigned {task.createdAt}</p>
                      </div>
                      <button
                        type="button"
                        disabled={deletingId === task.id}
                        onClick={() => handleDeleteAssignment(task)}
                        title="Delete assignment"
                        className="rounded-lg border border-border bg-card p-2 text-muted-foreground transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Per-student Submissions */}
                <div className="divide-y divide-border">
                  {visibleSubmissions.map((sub) => {
                    const isEditing = Boolean(editingGradeIds[sub.id])
                    const previewUrl = sub.submittedFileId
                      ? `${API_BASE_URL}${API_ENDPOINTS.student.assignmentFile(sub.submittedFileId, false)}`
                      : null
                    const downloadUrl = sub.submittedFileId
                      ? `${API_BASE_URL}${API_ENDPOINTS.student.assignmentFile(sub.submittedFileId, true)}`
                      : null
                    const percentage =
                      sub.marksAwarded !== undefined && task.maxMarks > 0
                        ? Math.round((sub.marksAwarded / task.maxMarks) * 100)
                        : null

                    return (
                      <div key={sub.id} className="p-5 sm:p-6">
                        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                          <div className="flex items-center gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                              {getInitials(sub.studentName)}
                            </span>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-bold text-foreground">
                                  {sub.studentName}
                                </p>
                                <StatusBadge status={sub.status} />
                              </div>
                              <p className="text-xs text-muted-foreground">{sub.studentEmail}</p>
                            </div>
                          </div>

                          {sub.status === 'Graded' && percentage !== null ? (
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white">
                                {sub.marksAwarded} / {task.maxMarks} ({percentage}%)
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingGradeIds((prev) => ({
                                    ...prev,
                                    [sub.id]: !prev[sub.id],
                                  }))
                                }
                                className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
                              >
                                <Pencil className="size-3" />
                                {isEditing ? 'Cancel' : 'Edit Grade'}
                              </button>
                            </div>
                          ) : null}
                        </div>

                        {/* Status Body */}
                        {sub.status === 'Pending' ? (
                          <div className="mt-3 flex items-center gap-2 rounded-xl border border-dashed border-border bg-muted/35 px-4 py-3 text-xs text-muted-foreground">
                            <Clock className="size-4 shrink-0 text-amber-600" />
                            <span>
                              Awaiting student document upload. Grading will unlock automatically once{' '}
                              <strong className="text-foreground">{sub.studentName}</strong> submits their file.
                            </span>
                          </div>
                        ) : (
                          <div className="mt-4 space-y-3">
                            {/* Uploaded File Details */}
                            <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/35 p-3.5 sm:flex-row sm:items-center">
                              <div className="flex min-w-0 items-center gap-3">
                                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                                  <FileText className="size-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-mono text-xs font-semibold text-foreground">
                                    {sub.submittedFileName}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground">
                                    {sub.submittedFileSize
                                      ? `${formatFileSize(sub.submittedFileSize)} · `
                                      : ''}
                                    Uploaded {sub.submittedAt}
                                  </p>
                                </div>
                              </div>

                              {previewUrl && downloadUrl ? (
                                <div className="flex shrink-0 items-center gap-2">
                                  <a
                                    href={previewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
                                  >
                                    <ExternalLink className="size-3.5" />
                                    Preview
                                  </a>
                                  <a
                                    href={downloadUrl}
                                    download={sub.submittedFileName}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary/10 px-3 text-xs font-semibold text-primary hover:bg-primary/20"
                                  >
                                    <Download className="size-3.5" />
                                    Download
                                  </a>
                                </div>
                              ) : null}
                            </div>

                            {sub.submissionNote ? (
                              <div className="rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-2.5 text-xs text-foreground">
                                <span className="font-semibold text-primary">Student note: </span>
                                {sub.submissionNote}
                              </div>
                            ) : null}

                            {/* Published Feedback (when Graded & not editing) */}
                            {sub.status === 'Graded' && !isEditing ? (
                              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
                                <p className="font-bold">Published Feedback</p>
                                <p className="mt-1 leading-relaxed">{sub.instructorFeedback}</p>
                                {sub.gradedAt ? (
                                  <p className="mt-1.5 text-[11px] text-emerald-800">
                                    Published on {sub.gradedAt}
                                  </p>
                                ) : null}
                              </div>
                            ) : (
                              /* Grading Form (when Submitted or editing Graded) */
                              <div className="grid gap-3 rounded-xl border border-border bg-muted/40 p-4 md:grid-cols-12">
                                <div className="md:col-span-3">
                                  <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">
                                    Marks (0–{task.maxMarks})
                                  </label>
                                  <Input
                                    type="number"
                                    min={0}
                                    max={task.maxMarks}
                                    step="1"
                                    placeholder={`e.g. ${Math.round(task.maxMarks * 0.9)}`}
                                    value={
                                      marksMap[sub.id] ??
                                      (sub.marksAwarded !== undefined
                                        ? String(sub.marksAwarded)
                                        : '')
                                    }
                                    onChange={(e) =>
                                      setMarksMap((prev) => ({
                                        ...prev,
                                        [sub.id]: e.target.value,
                                      }))
                                    }
                                    className="h-10 bg-card"
                                  />
                                </div>
                                <div className="md:col-span-6">
                                  <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">
                                    Instructor Feedback
                                  </label>
                                  <Input
                                    placeholder="Share clear review comments & next steps…"
                                    value={
                                      feedbackMap[sub.id] ?? sub.instructorFeedback ?? ''
                                    }
                                    onChange={(e) =>
                                      setFeedbackMap((prev) => ({
                                        ...prev,
                                        [sub.id]: e.target.value,
                                      }))
                                    }
                                    className="h-10 bg-card"
                                  />
                                </div>
                                <div className="flex items-end md:col-span-3">
                                  <button
                                    type="button"
                                    disabled={gradingId === sub.id}
                                    onClick={() => handleGradeSubmission(task, sub)}
                                    className="inline-flex h-10 w-full items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
                                  >
                                    {gradingId === sub.id
                                      ? 'Publishing…'
                                      : sub.status === 'Graded'
                                        ? 'Update & Publish'
                                        : 'Publish Grade'}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Create Assignment Modal */}
      {isCreateOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071d49]/60 p-4 backdrop-blur-xs"
          onClick={() => setIsCreateOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-assignment-title"
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  New Practical Work
                </p>
                <h2
                  id="create-assignment-title"
                  className="mt-0.5 text-xl font-bold text-foreground"
                >
                  Create &amp; Assign Assignment
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Define the task brief and choose a single student or multiple students to receive it.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                aria-label="Close modal"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form
              onSubmit={handleCreateAssignment}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                {createError ? (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{createError}</span>
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Course <span className="text-destructive">*</span>
                    </label>
                    <Select
                      value={newCourseId}
                      onChange={(e) => setNewCourseId(e.target.value)}
                      className="w-full"
                    >
                      {data.courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Assignment Title <span className="text-destructive">*</span>
                    </label>
                    <Input
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. Mobile Checkout Heuristic Review"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Description &amp; Instructions <span className="text-destructive">*</span>
                    </label>
                    <Textarea
                      value={newInstructions}
                      onChange={(e) => setNewInstructions(e.target.value)}
                      placeholder="Explain deliverables, expected format (PDF/DOCX), evaluation criteria, and submission notes…"
                      className="min-h-24"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Deadline <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="date"
                      value={newDueDate}
                      onChange={(e) => setNewDueDate(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Maximum Marks <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={1000}
                      value={newMaxMarks}
                      onChange={(e) => setNewMaxMarks(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Student Multi-Select */}
                <div className="rounded-2xl border border-border bg-muted/25 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Assign to Students <span className="text-destructive">*</span>
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Pick one student or select multiple learners ({selectedStudentIds.length} of{' '}
                        {data.students.length} selected)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={selectAllVisibleStudents}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Select All
                      </button>
                      <span className="text-border">·</span>
                      <button
                        type="button"
                        onClick={() => setSelectedStudentIds([])}
                        className="text-xs font-semibold text-muted-foreground hover:text-foreground"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div className="relative mt-3">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Filter students by name or email…"
                      className="h-9 bg-card pl-8 text-xs"
                    />
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {filteredStudentsForModal.map((student) => {
                      const checked = selectedStudentIds.includes(student.id)
                      return (
                        <button
                          key={student.id}
                          type="button"
                          onClick={() => toggleStudentSelection(student.id)}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                            checked
                              ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                              : 'border-border bg-card hover:bg-muted/50'
                          }`}
                        >
                          <span
                            className={`grid size-5 shrink-0 place-items-center rounded-md border transition ${
                              checked
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border bg-card'
                            }`}
                          >
                            {checked ? <Check className="size-3.5" /> : null}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-foreground">
                              {student.name}
                              {student.email === 'alex.morgan@learnsphere.edu' ? (
                                <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                  Student Demo
                                </span>
                              ) : null}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {student.email}
                            </p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-2.5 border-t border-border bg-muted/20 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {creating
                    ? 'Creating…'
                    : `Create & Assign (${selectedStudentIds.length} Student${selectedStudentIds.length === 1 ? '' : 's'})`}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
