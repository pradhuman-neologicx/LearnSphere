'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Award,
  CheckCircle2,
  HelpCircle,
  Plus,
  Search,
  Users,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { NoticeBanner } from '@/components/shared/notice-banner'
import { PortalPageHeader } from '@/components/shared/portal-page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import {
  AssessmentEditorModal,
  type InstructorDraftQuestion as DraftQuestion,
} from '@/features/instructor/components/assessment-editor-modal'
import {
  normalizeDraftQuestions,
  validateAssessmentDraft,
} from '@/features/instructor/components/assessment-form-utils'
import { InstructorAssessmentCard } from '@/features/instructor/components/instructor-assessment-card'
import { adminService, instructorService } from '@/lib/api/services'
import type {
  Assessment,
  AssessmentAttempt,
  InstructorOverview,
} from '@/lib/api/types'

type FilterTab = 'all' | 'attempted' | 'pending'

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

function updateQuestionInList(
  prev: DraftQuestion[],
  key: string,
  patch: Partial<DraftQuestion>,
): DraftQuestion[] {
  return prev.map((q) => {
    if (q.key !== key) return q
    const next = { ...q, ...patch }
    if (patch.type === 'true-false') {
      next.options = ['True', 'False']
      next.correctIndex = Math.min(next.correctIndex, 1)
    } else if (patch.type === 'mcq' && q.type === 'true-false') {
      next.options = ['', '', '', '']
      next.correctIndex = 0
    }
    return next
  })
}

function updateOptionInList(
  prev: DraftQuestion[],
  key: string,
  idx: number,
  value: string,
): DraftQuestion[] {
  return prev.map((q) => {
    if (q.key !== key) return q
    const options = [...q.options]
    options[idx] = value
    return { ...q, options }
  })
}

function addOptionInList(prev: DraftQuestion[], key: string): DraftQuestion[] {
  return prev.map((q) =>
    q.key !== key || q.options.length >= 6 ? q : { ...q, options: [...q.options, ''] },
  )
}

function removeOptionInList(
  prev: DraftQuestion[],
  key: string,
  idx: number,
): DraftQuestion[] {
  return prev.map((q) => {
    if (q.key !== key || q.options.length <= 2) return q
    const options = q.options.filter((_, i) => i !== idx)
    const correctIndex =
      q.correctIndex === idx
        ? 0
        : q.correctIndex > idx
          ? q.correctIndex - 1
          : q.correctIndex
    return { ...q, options, correctIndex }
  })
}

function filterInstructorAssessments(
  assessments: Assessment[],
  history: AssessmentAttempt[],
  students: InstructorOverview['students'],
  courseFilter: string,
  activeTab: FilterTab,
  searchQuery: string,
): Assessment[] {
  const q = searchQuery.trim().toLowerCase()
  return assessments.filter((quiz) => {
    if (courseFilter !== 'all' && quiz.courseId !== courseFilter) return false
    const quizAttempts = history.filter((h) => h.assessmentId === quiz.id)
    if (activeTab === 'attempted' && quizAttempts.length === 0) return false
    if (activeTab === 'pending' && quizAttempts.length > 0) return false
    if (!q) return true
    const matchesMeta =
      quiz.title.toLowerCase().includes(q) ||
      quiz.courseTitle.toLowerCase().includes(q) ||
      quiz.description.toLowerCase().includes(q)
    const matchesStudent = (quiz.assignedStudentIds ?? []).some((sid) => {
      const st = students.find((s) => s.id === sid)
      return st && (st.name.toLowerCase().includes(q) || st.email.toLowerCase().includes(q))
    })
    return matchesMeta || matchesStudent
  })
}

function mapQuizToDraftQuestions(quiz: Assessment): DraftQuestion[] {
  return (quiz.questions ?? []).map((q) => ({
    key: q.id,
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    options: q.type === 'true-false' ? ['True', 'False'] : [...q.options],
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    points: String(q.points),
  }))
}

function computeAssessmentStats(assessments: Assessment[], history: AssessmentAttempt[]) {
  const totalQuestions = assessments.reduce((sum, q) => sum + (q.questions ?? []).length, 0)
  const totalAttempts = history.length
  const passedCount = history.filter((h) => h.passed).length
  const passRate = totalAttempts > 0 ? Math.round((passedCount / totalAttempts) * 100) : 0
  return { totalAssessments: assessments.length, totalQuestions, totalAttempts, passRate }
}

function AssessmentsFilterBar({
  totalCount,
  activeTab,
  courseFilter,
  searchQuery,
  courses,
  onTabChange,
  onCourseChange,
  onSearchChange,
}: {
  totalCount: number
  activeTab: FilterTab
  courseFilter: string
  searchQuery: string
  courses: InstructorOverview['courses']
  onTabChange: (tab: FilterTab) => void
  onCourseChange: (value: string) => void
  onSearchChange: (value: string) => void
}) {
  const tabs: Array<{ key: FilterTab; label: string }> = [
    { key: 'all', label: `All (${totalCount})` },
    { key: 'attempted', label: 'Has Attempts' },
    { key: 'pending', label: 'No Attempts Yet' },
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
              placeholder="Search quiz or student…"
              className="h-9 w-full pl-8 text-xs sm:w-56"
            />
          </div>
          <Select
            value={courseFilter}
            onChange={(e) => onCourseChange(e.target.value)}
            className="h-9 w-full text-xs sm:w-56"
          >
            <option value="all">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </Card>
  )
}

function useAssessmentModal({
  api,
  courses,
  students,
  onSaved,
}: {
  api: typeof adminService | typeof instructorService
  courses: InstructorOverview['courses']
  students: InstructorOverview['students']
  onSaved: (saved: Assessment, isEdit: boolean) => void
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAssessmentId, setEditingAssessmentId] = useState<string | null>(null)
  const [courseId, setCourseId] = useState(courses[0]?.id ?? 'c1')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [durationMinutes, setDurationMinutes] = useState('10')
  const [passingScore, setPassingScore] = useState('70')
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])
  const [studentSearch, setStudentSearch] = useState('')
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([makeEmptyQuestion('mcq')])
  const [modalError, setModalError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isModalOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isModalOpen])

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
  const draftTotalPoints = useMemo(
    () => draftQuestions.reduce((sum, q) => sum + Math.max(0, Number(q.points) || 0), 0),
    [draftQuestions],
  )

  function openCreateModal() {
    setEditingAssessmentId(null)
    setCourseId(courses[0]?.id ?? 'c1')
    setTitle('')
    setDescription('')
    setDurationMinutes('10')
    setPassingScore('70')
    setSelectedStudentIds([])
    setStudentSearch('')
    setDraftQuestions([makeEmptyQuestion('mcq')])
    setModalError('')
    setIsModalOpen(true)
  }

  function openEditModal(quiz: Assessment) {
    setEditingAssessmentId(quiz.id)
    setCourseId(quiz.courseId)
    setTitle(quiz.title)
    setDescription(quiz.description)
    setDurationMinutes(String(quiz.durationMinutes))
    setPassingScore(String(quiz.passingScore))
    setSelectedStudentIds([...(quiz.assignedStudentIds ?? [])])
    setStudentSearch('')
    setDraftQuestions(mapQuizToDraftQuestions(quiz))
    setModalError('')
    setIsModalOpen(true)
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setModalError('')
    const validationError = validateAssessmentDraft({
      title,
      description,
      durationMinutes,
      passingScore,
      selectedStudentIds,
      draftQuestions,
    })
    if (validationError) {
      setModalError(validationError)
      return
    }
    const payload = {
      courseId,
      title: title.trim(),
      description: description.trim(),
      durationMinutes: Math.round(Number(durationMinutes)),
      passingScore: Math.round(Number(passingScore)),
      studentIds: selectedStudentIds,
      questions: normalizeDraftQuestions(draftQuestions),
    }
    setSaving(true)
    try {
      const res = editingAssessmentId
        ? await api.updateAssessment(editingAssessmentId, payload)
        : await api.createAssessment(payload)
      onSaved(res.data, Boolean(editingAssessmentId))
      setIsModalOpen(false)
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to save assessment.')
    } finally {
      setSaving(false)
    }
  }

  return {
    isModalOpen,
    editingAssessmentId,
    saving,
    modalError,
    courseId,
    title,
    description,
    durationMinutes,
    passingScore,
    selectedStudentIds,
    selectedStudentIdSet,
    studentSearch,
    filteredStudents,
    draftQuestions,
    draftTotalPoints,
    openCreateModal,
    openEditModal,
    closeModal: () => setIsModalOpen(false),
    handleSave,
    setCourseId,
    setTitle,
    setDescription,
    setDurationMinutes,
    setPassingScore,
    setStudentSearch,
    toggleStudent: (id: string) =>
      setSelectedStudentIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
      ),
    selectAllStudents: () => setSelectedStudentIds(students.map((s) => s.id)),
    clearStudents: () => setSelectedStudentIds([]),
    addQuestion: (type: 'mcq' | 'true-false') =>
      setDraftQuestions((prev) => [...prev, makeEmptyQuestion(type)]),
    removeQuestion: (key: string) =>
      setDraftQuestions((prev) => prev.filter((item) => item.key !== key)),
    updateQuestion: (key: string, patch: Partial<DraftQuestion>) =>
      setDraftQuestions((prev) => updateQuestionInList(prev, key, patch)),
    addOption: (key: string) => setDraftQuestions((prev) => addOptionInList(prev, key)),
    updateOption: (key: string, idx: number, value: string) =>
      setDraftQuestions((prev) => updateOptionInList(prev, key, idx, value)),
    removeOption: (key: string, idx: number) =>
      setDraftQuestions((prev) => removeOptionInList(prev, key, idx)),
  }
}

export function InstructorAssessmentsManager({
  data,
  mode = 'instructor',
}: {
  data: InstructorOverview
  mode?: 'instructor' | 'admin'
}) {
  const api = mode === 'admin' ? adminService : instructorService
  const [assessments, setAssessments] = useState<Assessment[]>(data.assessments ?? [])
  const [history, setHistory] = useState<AssessmentAttempt[]>(data.assessmentHistory ?? [])
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [courseFilter, setCourseFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [expandedQuizIds, setExpandedQuizIds] = useState<Record<string, boolean>>({})
  const [expandedAttemptKey, setExpandedAttemptKey] = useState<string>('')
  const [deletingId, setDeletingId] = useState('')
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const modal = useAssessmentModal({
    api,
    courses: data.courses,
    students: data.students,
    onSaved: (saved, isEdit) => {
      if (isEdit) {
        setAssessments((prev) => prev.map((a) => (a.id === saved.id ? saved : a)))
        setNotice({
          type: 'success',
          text: `Updated "${saved.title}" (${saved.questions.length} questions, ${saved.assignedStudentIds.length} students).`,
        })
      } else {
        setAssessments((prev) => [saved, ...prev])
        setExpandedQuizIds((prev) => ({ ...prev, [saved.id]: true }))
        setNotice({
          type: 'success',
          text: `Created "${saved.title}" and assigned to ${saved.assignedStudentIds.length} student${saved.assignedStudentIds.length === 1 ? '' : 's'}.`,
        })
      }
    },
  })

  const refreshData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const res = await api.getAssessments()
      setAssessments(res.data.assessments ?? [])
      setHistory(res.data.history ?? [])
    } catch {
      // Keep current state on transient failure
    } finally {
      setRefreshing(false)
    }
  }, [api])

  useEffect(() => {
    const onFocus = () => {
      refreshData(false)
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refreshData])

  const stats = useMemo(
    () => computeAssessmentStats(assessments, history),
    [assessments, history],
  )

  const filteredAssessments = useMemo(
    () =>
      filterInstructorAssessments(
        assessments,
        history,
        data.students,
        courseFilter,
        activeTab,
        searchQuery,
      ),
    [assessments, history, courseFilter, activeTab, searchQuery, data.students],
  )

  async function handleDelete(quiz: Assessment) {
    setDeletingId(quiz.id)
    setNotice(null)
    try {
      await api.deleteAssessment(quiz.id)
      setAssessments((prev) => prev.filter((a) => a.id !== quiz.id))
      setHistory((prev) => prev.filter((h) => h.assessmentId !== quiz.id))
      setNotice({ type: 'success', text: `Deleted "${quiz.title}".` })
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete assessment.',
      })
    } finally {
      setDeletingId('')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PortalPageHeader
        eyebrow={mode === 'admin' ? 'Platform Assessments Oversight' : 'Assessment Bank'}
        title={mode === 'admin' ? 'Assessments & Quizzes' : 'Quizzes & Assessments'}
        description={
          mode === 'admin'
            ? 'View, create, edit, or delete MCQ & True/False quizzes and inspect student attempt scores across all courses.'
            : 'Build MCQ & True/False quizzes, assign to single or multiple students, and inspect live attempt scores & answers.'
        }
        refreshing={refreshing}
        onRefresh={() => refreshData(true)}
        primaryAction={
          <button
            type="button"
            onClick={modal.openCreateModal}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition hover:bg-primary/90"
          >
            <Plus className="size-4" />
            Create Assessment
          </button>
        }
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Assessments"
          value={stats.totalAssessments}
          hint="Published in question bank"
          icon={<HelpCircle className="size-4" />}
        />
        <StatCard
          label="Total Questions"
          value={stats.totalQuestions}
          hint="MCQ & True/False items"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Student Attempts"
          value={stats.totalAttempts}
          hint="Auto-graded submissions"
          icon={<Users className="size-4" />}
        />
        <StatCard
          label="Overall Pass Rate"
          value={`${stats.passRate}%`}
          hint="Across recorded attempts"
          icon={<Award className="size-4" />}
        />
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <AssessmentsFilterBar
        totalCount={assessments.length}
        activeTab={activeTab}
        courseFilter={courseFilter}
        searchQuery={searchQuery}
        courses={data.courses}
        onTabChange={setActiveTab}
        onCourseChange={setCourseFilter}
        onSearchChange={setSearchQuery}
      />

      {/* Assessment Cards */}
      {filteredAssessments.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="size-6" />}
          title="No assessments match your filters"
          description="Create your first quiz with MCQ or True/False questions and assign it to learners."
          action={
            <button
              type="button"
              onClick={modal.openCreateModal}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-4" />
              Create Assessment
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredAssessments.map((quiz) => (
            <InstructorAssessmentCard
              key={quiz.id}
              quiz={quiz}
              students={data.students}
              history={history}
              isExpanded={Boolean(expandedQuizIds[quiz.id])}
              expandedAttemptKey={expandedAttemptKey}
              deleting={deletingId === quiz.id}
              onEdit={modal.openEditModal}
              onDelete={(target) => void handleDelete(target)}
              onToggleExpand={() =>
                setExpandedQuizIds((prev) => ({ ...prev, [quiz.id]: !prev[quiz.id] }))
              }
              onToggleAttemptKey={setExpandedAttemptKey}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Assessment Modal */}
      <AssessmentEditorModal
        open={modal.isModalOpen}
        editingAssessmentId={modal.editingAssessmentId}
        saving={modal.saving}
        modalError={modal.modalError}
        courses={data.courses}
        students={data.students}
        filteredStudents={modal.filteredStudents}
        courseId={modal.courseId}
        title={modal.title}
        description={modal.description}
        durationMinutes={modal.durationMinutes}
        passingScore={modal.passingScore}
        selectedStudentIds={modal.selectedStudentIds}
        selectedStudentIdSet={modal.selectedStudentIdSet}
        studentSearch={modal.studentSearch}
        draftQuestions={modal.draftQuestions}
        draftTotalPoints={modal.draftTotalPoints}
        onClose={modal.closeModal}
        onSubmit={modal.handleSave}
        onCourseChange={modal.setCourseId}
        onTitleChange={modal.setTitle}
        onDescriptionChange={modal.setDescription}
        onDurationChange={modal.setDurationMinutes}
        onPassingScoreChange={modal.setPassingScore}
        onStudentSearchChange={modal.setStudentSearch}
        onToggleStudent={modal.toggleStudent}
        onSelectAllStudents={modal.selectAllStudents}
        onClearStudents={modal.clearStudents}
        onAddQuestion={modal.addQuestion}
        onRemoveQuestion={modal.removeQuestion}
        onUpdateQuestion={modal.updateQuestion}
        onAddOption={modal.addOption}
        onUpdateOption={modal.updateOption}
        onRemoveOption={modal.removeOption}
      />
    </div>
  )
}
