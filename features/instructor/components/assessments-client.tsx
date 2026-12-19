'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  HelpCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { EmptyState } from '@/components/shared/empty-state'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { adminService, instructorService } from '@/lib/api/services'
import type {
  Assessment,
  AssessmentAttempt,
  InstructorOverview,
} from '@/lib/api/types'

type FilterTab = 'all' | 'attempted' | 'pending'

type DraftQuestion = {
  key: string
  id?: string
  type: 'mcq' | 'true-false'
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  points: string
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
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

  // Modal state (shared for create & edit)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAssessmentId, setEditingAssessmentId] = useState<string | null>(null)
  const [courseId, setCourseId] = useState(data.courses[0]?.id ?? 'c1')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [durationMinutes, setDurationMinutes] = useState('10')
  const [passingScore, setPassingScore] = useState('70')
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])
  const [studentSearch, setStudentSearch] = useState('')
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([makeEmptyQuestion('mcq')])
  const [modalError, setModalError] = useState('')
  const [saving, setSaving] = useState(false)

  const refreshData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const res = await api.getAssessments()
      setAssessments(res.data.assessments ?? [])
      setHistory(res.data.history ?? [])
    } catch {
      // Keep current state on transient failure
    } finally {
      if (showSpinner) setRefreshing(false)
    }
  }, [api])

  useEffect(() => {
    const onFocus = () => {
      refreshData(false)
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refreshData])

  useEffect(() => {
    if (!isModalOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isModalOpen])

  const stats = useMemo(() => {
    const totalQuestions = assessments.reduce((sum, q) => sum + (q.questions ?? []).length, 0)
    const totalAttempts = history.length
    const passedCount = history.filter((h) => h.passed).length
    const passRate = totalAttempts > 0 ? Math.round((passedCount / totalAttempts) * 100) : 0
    return {
      totalAssessments: assessments.length,
      totalQuestions,
      totalAttempts,
      passRate,
    }
  }, [assessments, history])

  const filteredAssessments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return assessments.filter((quiz) => {
      if (courseFilter !== 'all' && quiz.courseId !== courseFilter) return false
      const quizAttempts = history.filter((h) => h.assessmentId === quiz.id)
      if (activeTab === 'attempted' && quizAttempts.length === 0) return false
      if (activeTab === 'pending' && quizAttempts.length > 0) return false
      if (q) {
        const matchesMeta =
          quiz.title.toLowerCase().includes(q) ||
          quiz.courseTitle.toLowerCase().includes(q) ||
          quiz.description.toLowerCase().includes(q)
        const matchesStudent = (quiz.assignedStudentIds ?? []).some((sid) => {
          const st = data.students.find((s) => s.id === sid)
          return (
            st &&
            (st.name.toLowerCase().includes(q) || st.email.toLowerCase().includes(q))
          )
        })
        if (!matchesMeta && !matchesStudent) return false
      }
      return true
    })
  }, [assessments, history, courseFilter, activeTab, searchQuery, data.students])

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

  const draftTotalPoints = useMemo(
    () => draftQuestions.reduce((sum, q) => sum + (Math.max(0, Number(q.points) || 0)), 0),
    [draftQuestions],
  )

  function openCreateModal() {
    setEditingAssessmentId(null)
    setCourseId(data.courses[0]?.id ?? 'c1')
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
    setDraftQuestions(
      (quiz.questions ?? []).map((q) => ({
        key: q.id,
        id: q.id,
        type: q.type,
        prompt: q.prompt,
        options: q.type === 'true-false' ? ['True', 'False'] : [...q.options],
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        points: String(q.points),
      })),
    )
    setModalError('')
    setIsModalOpen(true)
  }

  function toggleStudent(studentId: string) {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId],
    )
  }

  function updateQuestion(key: string, patch: Partial<DraftQuestion>) {
    setDraftQuestions((prev) =>
      prev.map((q) => {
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
      }),
    )
  }

  function updateOption(key: string, idx: number, value: string) {
    setDraftQuestions((prev) =>
      prev.map((q) => {
        if (q.key !== key) return q
        const options = [...q.options]
        options[idx] = value
        return { ...q, options }
      }),
    )
  }

  function addOption(key: string) {
    setDraftQuestions((prev) =>
      prev.map((q) => {
        if (q.key !== key || q.options.length >= 6) return q
        return { ...q, options: [...q.options, ''] }
      }),
    )
  }

  function removeOption(key: string, idx: number) {
    setDraftQuestions((prev) =>
      prev.map((q) => {
        if (q.key !== key || q.options.length <= 2) return q
        const options = q.options.filter((_, i) => i !== idx)
        const correctIndex =
          q.correctIndex === idx
            ? 0
            : q.correctIndex > idx
              ? q.correctIndex - 1
              : q.correctIndex
        return { ...q, options, correctIndex }
      }),
    )
  }

  async function handleSaveAssessment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setModalError('')

    if (!title.trim()) {
      setModalError('Please enter an assessment title.')
      return
    }
    if (!description.trim()) {
      setModalError('Please enter a short description or instructions.')
      return
    }
    const dur = Number(durationMinutes)
    if (Number.isNaN(dur) || dur < 1) {
      setModalError('Duration must be at least 1 minute.')
      return
    }
    const pass = Number(passingScore)
    if (Number.isNaN(pass) || pass < 1 || pass > 100) {
      setModalError('Passing score must be between 1% and 100%.')
      return
    }
    if (selectedStudentIds.length === 0) {
      setModalError('Please assign this assessment to at least one student.')
      return
    }
    if (draftQuestions.length === 0) {
      setModalError('Add at least one question to the assessment.')
      return
    }

    for (let i = 0; i < draftQuestions.length; i++) {
      const q = draftQuestions[i]
      if (!q.prompt.trim()) {
        setModalError(`Question ${i + 1} needs a prompt.`)
        return
      }
      const pts = Number(q.points)
      if (Number.isNaN(pts) || pts <= 0) {
        setModalError(`Question ${i + 1} points must be greater than 0.`)
        return
      }
      if (q.type === 'mcq') {
        const cleaned = q.options.map((o) => o.trim()).filter(Boolean)
        if (cleaned.length < 2) {
          setModalError(`Question ${i + 1} needs at least 2 filled options.`)
          return
        }
        if (!q.options[q.correctIndex]?.trim()) {
          setModalError(`Question ${i + 1}: select a non-empty option as the correct answer.`)
          return
        }
      }
    }

    const normalizedQuestions = draftQuestions.map((q) => {
      if (q.type === 'true-false') {
        return {
          ...(q.id ? { id: q.id } : {}),
          type: 'true-false' as const,
          prompt: q.prompt.trim(),
          options: ['True', 'False'],
          correctIndex: Math.min(q.correctIndex, 1),
          explanation: q.explanation.trim(),
          points: Math.round(Number(q.points)),
        }
      }
      const keptOptions: string[] = []
      let mappedCorrect = 0
      q.options.forEach((opt, idx) => {
        const trimmed = opt.trim()
        if (!trimmed) return
        if (idx === q.correctIndex) mappedCorrect = keptOptions.length
        keptOptions.push(trimmed)
      })
      return {
        ...(q.id ? { id: q.id } : {}),
        type: 'mcq' as const,
        prompt: q.prompt.trim(),
        options: keptOptions,
        correctIndex: mappedCorrect,
        explanation: q.explanation.trim(),
        points: Math.round(Number(q.points)),
      }
    })

    const payload = {
      courseId,
      title: title.trim(),
      description: description.trim(),
      durationMinutes: Math.round(dur),
      passingScore: Math.round(pass),
      studentIds: selectedStudentIds,
      questions: normalizedQuestions,
    }

    setSaving(true)
    try {
      if (editingAssessmentId) {
        const res = await api.updateAssessment(editingAssessmentId, payload)
        setAssessments((prev) =>
          prev.map((a) => (a.id === editingAssessmentId ? res.data : a)),
        )
        setNotice({
          type: 'success',
          text: `Updated "${res.data.title}" (${res.data.questions.length} questions, ${res.data.assignedStudentIds.length} students).`,
        })
      } else {
        const res = await api.createAssessment(payload)
        setAssessments((prev) => [res.data, ...prev])
        setExpandedQuizIds((prev) => ({ ...prev, [res.data.id]: true }))
        setNotice({
          type: 'success',
          text: `Created "${res.data.title}" and assigned to ${res.data.assignedStudentIds.length} student${res.data.assignedStudentIds.length === 1 ? '' : 's'}.`,
        })
      }
      setIsModalOpen(false)
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to save assessment.')
    } finally {
      setSaving(false)
    }
  }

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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            {mode === 'admin' ? 'Platform Assessments Oversight' : 'Assessment Bank'}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {mode === 'admin' ? 'Assessments & Quizzes' : 'Quizzes & Assessments'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === 'admin'
              ? 'View, create, edit, or delete MCQ & True/False quizzes and inspect student attempt scores across all courses.'
              : 'Build MCQ & True/False quizzes, assign to single or multiple students, and inspect live attempt scores & answers.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => refreshData(true)}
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
            Create Assessment
          </button>
        </div>
      </div>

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
                { key: 'all', label: `All (${assessments.length})` },
                { key: 'attempted', label: 'Has Attempts' },
                { key: 'pending', label: 'No Attempts Yet' },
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
                placeholder="Search quiz or student…"
                className="h-9 w-full pl-8 text-xs sm:w-56"
              />
            </div>
            <Select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="h-9 w-full text-xs sm:w-56"
            >
              <option value="all">All Courses</option>
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Assessment Cards */}
      {filteredAssessments.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="size-6" />}
          title="No assessments match your filters"
          description="Create your first quiz with MCQ or True/False questions and assign it to learners."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-4" />
              Create Assessment
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredAssessments.map((quiz) => {
            const assignedIds = quiz.assignedStudentIds ?? []
            const questions = quiz.questions ?? []
            const totalPoints = questions.reduce((sum, q) => sum + q.points, 0)
            const quizAttempts = history.filter((h) => h.assessmentId === quiz.id)

            const assignedStudents = assignedIds.map((sid) => {
              const student = data.students.find((s) => s.id === sid)
              const attempts = quizAttempts.filter(
                (h) =>
                  h.studentId === sid ||
                  (student &&
                    h.studentEmail.toLowerCase() === student.email.toLowerCase()),
              )
              return {
                id: sid,
                name: student?.name ?? sid,
                email: student?.email ?? '',
                attempts,
                latest: attempts[0] ?? null,
              }
            })

            const attemptedStudentsCount = assignedStudents.filter((s) => s.latest).length
            const passedStudentsCount = assignedStudents.filter(
              (s) => s.latest?.passed,
            ).length
            const isExpanded = Boolean(expandedQuizIds[quiz.id])

            return (
              <Card key={quiz.id} className="overflow-hidden p-0">
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{quiz.courseTitle}</Badge>
                        <Badge variant="outline" className="gap-1">
                          <Users className="size-3" />
                          {assignedIds.length} Student{assignedIds.length === 1 ? '' : 's'}
                        </Badge>
                        <Badge variant="default">
                          {attemptedStudentsCount}/{assignedIds.length} Attempted
                        </Badge>
                        {passedStudentsCount > 0 ? (
                          <Badge variant="success">
                            {passedStudentsCount}/{assignedIds.length} Passed
                          </Badge>
                        ) : null}
                      </div>
                      <h2 className="mt-2.5 text-lg font-bold text-foreground">{quiz.title}</h2>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {quiz.description}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <HelpCircle className="size-3.5 text-primary" />
                          {questions.length} question{questions.length === 1 ? '' : 's'} ({totalPoints} pts)
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="size-3.5 text-primary" />
                          {quiz.durationMinutes} min
                        </span>
                        <span>
                          Pass threshold: <strong className="text-foreground">{quiz.passingScore}%</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(quiz)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:bg-muted"
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === quiz.id}
                        onClick={() => handleDelete(quiz)}
                        className="inline-flex h-9 items-center justify-center rounded-full border border-border bg-card px-3 text-muted-foreground hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        title="Delete assessment"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedQuizIds((prev) => ({ ...prev, [quiz.id]: !prev[quiz.id] }))
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary/10 px-4 text-xs font-semibold text-primary hover:bg-primary/20"
                      >
                        Student Results
                        {isExpanded ? (
                          <ChevronUp className="size-3.5" />
                        ) : (
                          <ChevronDown className="size-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Student Results & Answer Breakdown */}
                {isExpanded ? (
                  <div className="divide-y divide-border border-t border-border bg-muted/20">
                    {assignedStudents.length === 0 ? (
                      <p className="p-5 text-xs text-muted-foreground">
                        No students assigned to this assessment yet.
                      </p>
                    ) : (
                      assignedStudents.map((row) => {
                        const rowKey = `${quiz.id}-${row.id}`
                        const showAnswers = expandedAttemptKey === rowKey && row.latest

                        return (
                          <div key={rowKey} className="p-5 sm:px-6">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                              <div className="flex items-center gap-3">
                                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                  {getInitials(row.name)}
                                </span>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-bold text-foreground">{row.name}</p>
                                    {row.latest ? (
                                      <StatusBadge
                                        status={row.latest.passed ? 'Passed' : 'Failed'}
                                      />
                                    ) : (
                                      <StatusBadge status="Pending" />
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    {row.email}
                                    {row.latest
                                      ? ` · ${row.attempts.length} attempt${row.attempts.length === 1 ? '' : 's'} · Latest ${row.latest.submittedAt}`
                                      : ' · Has not attempted yet'}
                                  </p>
                                </div>
                              </div>

                              {row.latest ? (
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-bold text-white ${
                                      row.latest.passed ? 'bg-emerald-700' : 'bg-red-600'
                                    }`}
                                  >
                                    {row.latest.score}/{row.latest.totalPoints} ({row.latest.percentage}%)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedAttemptKey(showAnswers ? '' : rowKey)
                                    }
                                    className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
                                  >
                                    {showAnswers ? 'Hide Answers' : 'View Answers'}
                                  </button>
                                </div>
                              ) : null}
                            </div>

                            {showAnswers && row.latest ? (
                              <div className="mt-4 space-y-2.5 rounded-2xl border border-border bg-card p-4">
                                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                  Answer Breakdown (Latest Attempt)
                                </p>
                                {questions.map((q, qIdx) => {
                                  const pickedIdx = row.latest!.answers?.[q.id]
                                  const isRight = pickedIdx === q.correctIndex
                                  return (
                                    <div
                                      key={q.id}
                                      className={`rounded-xl border p-3 text-xs ${
                                        isRight
                                          ? 'border-emerald-200 bg-emerald-50/60'
                                          : 'border-red-200 bg-red-50/60'
                                      }`}
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <p className="font-semibold text-foreground">
                                          Q{qIdx + 1}. {q.prompt}
                                        </p>
                                        <span className="inline-flex shrink-0 items-center gap-1 font-bold">
                                          {isRight ? (
                                            <span className="inline-flex items-center gap-1 text-emerald-700">
                                              <CheckCircle2 className="size-3.5" /> +{q.points}
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-1 text-red-700">
                                              <XCircle className="size-3.5" /> 0/{q.points}
                                            </span>
                                          )}
                                        </span>
                                      </div>
                                      <p className="mt-1.5 text-muted-foreground">
                                        Student chose:{' '}
                                        <strong className="text-foreground">
                                          {pickedIdx !== undefined
                                            ? q.options[pickedIdx] ?? '—'
                                            : 'No answer'}
                                        </strong>
                                        {!isRight ? (
                                          <>
                                            {' '}
                                            · Correct:{' '}
                                            <strong className="text-emerald-800">
                                              {q.options[q.correctIndex]}
                                            </strong>
                                          </>
                                        ) : null}
                                      </p>
                                    </div>
                                  )
                                })}
                              </div>
                            ) : null}
                          </div>
                        )
                      })
                    )}
                  </div>
                ) : null}
              </Card>
            )
          })}
        </div>
      )}

      {/* Create / Edit Assessment Modal */}
      {isModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071d49]/60 p-4 backdrop-blur-xs"
          onClick={() => setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="assessment-modal-title"
        >
          <div
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  {editingAssessmentId ? 'Edit Assessment' : 'New Quiz Builder'}
                </p>
                <h2
                  id="assessment-modal-title"
                  className="mt-0.5 text-xl font-bold text-foreground"
                >
                  {editingAssessmentId
                    ? 'Update Assessment & Questions'
                    : 'Create & Assign Assessment'}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add MCQ or True/False questions, mark the correct answer, and pick target students.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Close modal"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveAssessment}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                {modalError ? (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{modalError}</span>
                  </div>
                ) : null}

                {/* Core Details */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Course <span className="text-destructive">*</span>
                    </label>
                    <Select
                      value={courseId}
                      onChange={(e) => setCourseId(e.target.value)}
                      className="w-full"
                    >
                      {data.courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Assessment Title <span className="text-destructive">*</span>
                    </label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. UX Research Methods Quiz"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Description / Instructions <span className="text-destructive">*</span>
                    </label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Briefly describe what topics this assessment covers…"
                      className="min-h-20"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Duration (minutes) <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={180}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-foreground">
                      Passing Score (%) <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={100}
                      value={passingScore}
                      onChange={(e) => setPassingScore(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Assign Students */}
                <div className="rounded-2xl border border-border bg-muted/25 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Assign to Students <span className="text-destructive">*</span>
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Select single or multiple students ({selectedStudentIds.length} of{' '}
                        {data.students.length} selected)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentIds(data.students.map((s) => s.id))}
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
                          onClick={() => toggleStudent(student.id)}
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

                {/* Question Builder */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Questions ({draftQuestions.length}) · Total {draftTotalPoints} pts
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Mark the circle beside the correct answer for auto-grading.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setDraftQuestions((prev) => [...prev, makeEmptyQuestion('mcq')])
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-primary/40 bg-primary/5 px-3 text-xs font-semibold text-primary hover:bg-primary/10"
                      >
                        <Plus className="size-3" /> MCQ
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftQuestions((prev) => [
                            ...prev,
                            makeEmptyQuestion('true-false'),
                          ])
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
                      >
                        <Plus className="size-3" /> True / False
                      </button>
                    </div>
                  </div>

                  {draftQuestions.map((q, qIndex) => (
                    <div
                      key={q.key}
                      className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                            Q{qIndex + 1}
                          </span>
                          <Select
                            value={q.type}
                            onChange={(e) =>
                              updateQuestion(q.key, {
                                type: e.target.value as 'mcq' | 'true-false',
                              })
                            }
                            className="h-8 bg-card text-xs"
                          >
                            <option value="mcq">Multiple Choice</option>
                            <option value="true-false">True / False</option>
                          </Select>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-muted-foreground">
                              Pts:
                            </span>
                            <Input
                              type="number"
                              min={1}
                              max={500}
                              value={q.points}
                              onChange={(e) =>
                                updateQuestion(q.key, { points: e.target.value })
                              }
                              className="h-8 w-20 bg-card text-xs"
                            />
                          </div>
                          {draftQuestions.length > 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setDraftQuestions((prev) =>
                                  prev.filter((item) => item.key !== q.key),
                                )
                              }
                              className="rounded-lg p-1.5 text-muted-foreground hover:bg-red-50 hover:text-red-600"
                              aria-label="Remove question"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          ) : null}
                        </div>
                      </div>

                      <Input
                        value={q.prompt}
                        onChange={(e) => updateQuestion(q.key, { prompt: e.target.value })}
                        placeholder="Enter question prompt…"
                        className="bg-card"
                      />

                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isCorrect = q.correctIndex === optIdx
                          return (
                            <div key={`${q.key}-opt-${optIdx}`} className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuestion(q.key, { correctIndex: optIdx })
                                }
                                title="Mark as correct answer"
                                className={`grid size-6 shrink-0 place-items-center rounded-full border-2 transition ${
                                  isCorrect
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : 'border-border bg-card hover:border-emerald-500'
                                }`}
                              >
                                {isCorrect ? <Check className="size-3.5" /> : null}
                              </button>
                              {q.type === 'true-false' ? (
                                <span
                                  onClick={() =>
                                    updateQuestion(q.key, { correctIndex: optIdx })
                                  }
                                  className={`flex-1 cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                                    isCorrect
                                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                      : 'border-border bg-card text-foreground'
                                  }`}
                                >
                                  {opt}
                                  {isCorrect ? ' (Correct Answer)' : ''}
                                </span>
                              ) : (
                                <>
                                  <Input
                                    value={opt}
                                    onChange={(e) =>
                                      updateOption(q.key, optIdx, e.target.value)
                                    }
                                    placeholder={`Option ${optIdx + 1}${isCorrect ? ' (Correct)' : ''}`}
                                    className={`h-9 bg-card text-xs ${
                                      isCorrect ? 'border-emerald-400 ring-1 ring-emerald-200' : ''
                                    }`}
                                  />
                                  {q.options.length > 2 ? (
                                    <button
                                      type="button"
                                      onClick={() => removeOption(q.key, optIdx)}
                                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                      aria-label="Remove option"
                                    >
                                      <X className="size-3.5" />
                                    </button>
                                  ) : null}
                                </>
                              )}
                            </div>
                          )
                        })}

                        {q.type === 'mcq' && q.options.length < 6 ? (
                          <button
                            type="button"
                            onClick={() => addOption(q.key)}
                            className="inline-flex items-center gap-1 pl-8 text-[11px] font-semibold text-primary hover:underline"
                          >
                            <Plus className="size-3" /> Add Option
                          </button>
                        ) : null}
                      </div>

                      <Input
                        value={q.explanation}
                        onChange={(e) =>
                          updateQuestion(q.key, { explanation: e.target.value })
                        }
                        placeholder="Optional explanation shown to students after submission…"
                        className="h-9 bg-card text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-border bg-muted/20 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {saving
                    ? 'Saving…'
                    : editingAssessmentId
                      ? 'Save Changes'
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
