'use client'

import { AlertCircle, X } from 'lucide-react'
import { ModalStudentPicker } from '@/components/shared/modal-student-picker'
import { Input, Textarea } from '@/components/ui/input'
import { ModalDialog } from '@/components/ui/modal-dialog'
import { Select } from '@/components/ui/select'
import type { Course, InstructorStudentRow } from '@/lib/api/types'

export function CreateAssignmentModal({
  open,
  onClose,
  onSubmit,
  creating,
  createError,
  courses,
  students,
  filteredStudents,
  selectedStudentIds,
  selectedStudentIdSet,
  newCourseId,
  newTitle,
  newInstructions,
  newDueDate,
  newMaxMarks,
  studentSearch,
  onCourseChange,
  onTitleChange,
  onInstructionsChange,
  onDueDateChange,
  onMaxMarksChange,
  onStudentSearchChange,
  onToggleStudent,
  onSelectAllVisible,
  onClearStudents,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  creating: boolean
  createError: string
  courses: Course[]
  students: InstructorStudentRow[]
  filteredStudents: InstructorStudentRow[]
  selectedStudentIds: string[]
  selectedStudentIdSet: Set<string>
  newCourseId: string
  newTitle: string
  newInstructions: string
  newDueDate: string
  newMaxMarks: string
  studentSearch: string
  onCourseChange: (value: string) => void
  onTitleChange: (value: string) => void
  onInstructionsChange: (value: string) => void
  onDueDateChange: (value: string) => void
  onMaxMarksChange: (value: string) => void
  onStudentSearchChange: (value: string) => void
  onToggleStudent: (studentId: string) => void
  onSelectAllVisible: () => void
  onClearStudents: () => void
}) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      ariaLabelledBy="create-assignment-title"
      className="max-w-2xl backdrop:bg-abyss/70"
    >
      <div className="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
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
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Close modal"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {createError ? (
              <div className="flex items-center gap-2 rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs font-semibold text-destructive-text">
                <AlertCircle className="size-4 shrink-0" />
                <span>{createError}</span>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="inst-asg-course" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Course <span className="text-destructive">*</span>
                </label>
                <Select
                  id="inst-asg-course"
                  value={newCourseId}
                  onChange={(e) => onCourseChange(e.target.value)}
                  className="w-full"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="inst-asg-title" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Assignment Title <span className="text-destructive">*</span>
                </label>
                <Input
                  id="inst-asg-title"
                  value={newTitle}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder="e.g. Mobile Checkout Heuristic Review"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="inst-asg-desc" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Description &amp; Instructions <span className="text-destructive">*</span>
                </label>
                <Textarea
                  id="inst-asg-desc"
                  value={newInstructions}
                  onChange={(e) => onInstructionsChange(e.target.value)}
                  placeholder="Explain deliverables, expected format (PDF/DOCX), evaluation criteria, and submission notes…"
                  className="min-h-24"
                  required
                />
              </div>

              <div>
                <label htmlFor="inst-asg-deadline" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Deadline <span className="text-destructive">*</span>
                </label>
                <Input
                  id="inst-asg-deadline"
                  type="date"
                  value={newDueDate}
                  onChange={(e) => onDueDateChange(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="inst-asg-marks" className="mb-1.5 block text-xs font-semibold text-foreground">
                  Maximum Marks <span className="text-destructive">*</span>
                </label>
                <Input
                  id="inst-asg-marks"
                  type="number"
                  min={1}
                  max={1000}
                  value={newMaxMarks}
                  onChange={(e) => onMaxMarksChange(e.target.value)}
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
              onSelectAll={onSelectAllVisible}
              onClear={onClearStudents}
            />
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
    </ModalDialog>
  )
}
