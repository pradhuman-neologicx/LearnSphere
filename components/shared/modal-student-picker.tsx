'use client'

import { Check, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import type { InstructorStudentRow } from '@/lib/api/types'

export function ModalStudentPicker({
  students,
  filteredStudents,
  selectedStudentIds,
  selectedStudentIdSet,
  search,
  onSearchChange,
  onToggleStudent,
  onSelectAll,
  onClear,
}: {
  students: InstructorStudentRow[]
  filteredStudents: InstructorStudentRow[]
  selectedStudentIds: string[]
  selectedStudentIdSet: Set<string>
  search: string
  onSearchChange: (value: string) => void
  onToggleStudent: (studentId: string) => void
  onSelectAll: () => void
  onClear: () => void
}) {
  return (
    <div className="rounded-2xl border border-border bg-muted/25 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-foreground">
            Assign to Students <span className="text-destructive">*</span>
          </p>
          <p className="text-[11px] text-muted-foreground">
            Select single or multiple students ({selectedStudentIds.length} of{' '}
            {students.length} selected)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Select All
          </button>
          <span className="text-border">·</span>
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter students by name or email…"
          className="h-9 bg-card pl-8 text-xs"
        />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {filteredStudents.map((student) => {
          const checked = selectedStudentIdSet.has(student.id)
          return (
            <button
              key={student.id}
              type="button"
              onClick={() => onToggleStudent(student.id)}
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
  )
}
