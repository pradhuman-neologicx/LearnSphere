'use client'

import { AlertCircle, Plus, X } from 'lucide-react'
import { ModalStudentPicker } from '@/components/shared/modal-student-picker'
import { Input, Textarea } from '@/components/ui/input'
import { ModalDialog } from '@/components/ui/modal-dialog'
import { Select } from '@/components/ui/select'
import { AssessmentQuestionEditorCard } from '@/features/instructor/components/assessment-question-editor-card'
import type { Course, InstructorStudentRow } from '@/lib/api/types'

export type InstructorDraftQuestion = {
  key: string
  id?: string
  type: 'mcq' | 'true-false'
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  points: string
}

export function AssessmentEditorModal({
  open,
  editingAssessmentId,
  saving,
  modalError,
  courses,
  students,
  filteredStudents,
  courseId,
  title,
  description,
  durationMinutes,
  passingScore,
  selectedStudentIds,
  selectedStudentIdSet,
  studentSearch,
  draftQuestions,
  draftTotalPoints,
  onClose,
  onSubmit,
  onCourseChange,
  onTitleChange,
  onDescriptionChange,
  onDurationChange,
  onPassingScoreChange,
  onStudentSearchChange,
  onToggleStudent,
  onSelectAllStudents,
  onClearStudents,
  onAddQuestion,
  onRemoveQuestion,
  onUpdateQuestion,
  onAddOption,
  onUpdateOption,
  onRemoveOption,
}: {
  open: boolean
  editingAssessmentId: string | null
  saving: boolean
  modalError: string
  courses: Course[]
  students: InstructorStudentRow[]
  filteredStudents: InstructorStudentRow[]
  courseId: string
  title: string
  description: string
  durationMinutes: string
  passingScore: string
  selectedStudentIds: string[]
  selectedStudentIdSet: Set<string>
  studentSearch: string
  draftQuestions: InstructorDraftQuestion[]
  draftTotalPoints: number
  onClose: () => void
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  onCourseChange: (value: string) => void
  onTitleChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onDurationChange: (value: string) => void
  onPassingScoreChange: (value: string) => void
  onStudentSearchChange: (value: string) => void
  onToggleStudent: (studentId: string) => void
  onSelectAllStudents: () => void
  onClearStudents: () => void
  onAddQuestion: (type: 'mcq' | 'true-false') => void
  onRemoveQuestion: (key: string) => void
  onUpdateQuestion: (key: string, patch: Partial<InstructorDraftQuestion>) => void
  onAddOption: (key: string) => void
  onUpdateOption: (key: string, optIdx: number, value: string) => void
  onRemoveOption: (key: string, optIdx: number) => void
}) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      ariaLabelledBy="assessment-modal-title"
      className="max-w-3xl backdrop:bg-abyss/70"
    >
      <div className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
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
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close modal"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {modalError ? (
              <div className="flex items-center gap-2 rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs font-semibold text-destructive-text">
                <AlertCircle className="size-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="inst-assess-course" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Course <span className="text-destructive">*</span>
                </label>
                <Select
                  id="inst-assess-course"
                  value={courseId}
                  onChange={(e) => onCourseChange(e.target.value)}
                  className="w-full"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="inst-assess-title" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Assessment Title <span className="text-destructive">*</span>
                </label>
                <Input
                  id="inst-assess-title"
                  value={title}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder="e.g. UX Research Methods Quiz"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="inst-assess-desc" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Description / Instructions <span className="text-destructive">*</span>
                </label>
                <Textarea
                  id="inst-assess-desc"
                  value={description}
                  onChange={(e) => onDescriptionChange(e.target.value)}
                  placeholder="Briefly describe what topics this assessment covers…"
                  className="min-h-20"
                  required
                />
              </div>

              <div>
                <label htmlFor="inst-assess-duration" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Duration (minutes) <span className="text-destructive">*</span>
                </label>
                <Input
                  id="inst-assess-duration"
                  type="number"
                  min={1}
                  max={180}
                  value={durationMinutes}
                  onChange={(e) => onDurationChange(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="inst-assess-passing" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Passing Score (%) <span className="text-destructive">*</span>
                </label>
                <Input
                  id="inst-assess-passing"
                  type="number"
                  min={1}
                  max={100}
                  value={passingScore}
                  onChange={(e) => onPassingScoreChange(e.target.value)}
                  required
                />
              </div>
            </div>

            <ModalStudentPicker
              students={students}
              filteredStudents={filteredStudents}
              selectedStudentIds={selectedStudentIds}
              selectedStudentIdSet={selectedStudentIdSet}
              search={studentSearch}
              onSearchChange={onStudentSearchChange}
              onToggleStudent={onToggleStudent}
              onSelectAll={onSelectAllStudents}
              onClear={onClearStudents}
            />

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
                    onClick={() => onAddQuestion('mcq')}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-primary/40 bg-primary/5 px-3 text-xs font-semibold text-primary hover:bg-primary/10"
                  >
                    <Plus className="size-3" /> MCQ
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddQuestion('true-false')}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <Plus className="size-3" /> True / False
                  </button>
                </div>
              </div>

              {draftQuestions.map((q, qIndex) => (
                <AssessmentQuestionEditorCard
                  key={q.key}
                  question={q}
                  index={qIndex}
                  canRemove={draftQuestions.length > 1}
                  onRemove={onRemoveQuestion}
                  onUpdate={onUpdateQuestion}
                  onAddOption={onAddOption}
                  onUpdateOption={onUpdateOption}
                  onRemoveOption={onRemoveOption}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-border bg-muted/20 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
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
    </ModalDialog>
  )
}
