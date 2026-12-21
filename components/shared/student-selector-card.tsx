'use client'

import { useMemo, useState } from 'react'
import { Check, Search } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { InstructorStudentRow } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export function StudentSelectorCard({
  students,
  selectedStudentIds,
  onChange,
  subtitle = 'Pick single or multiple students.',
}: {
  students: InstructorStudentRow[]
  selectedStudentIds: string[]
  onChange: (nextIds: string[]) => void
  subtitle?: string
}) {
  const [studentQuery, setStudentQuery] = useState('')

  const selectedStudentIdSet = useMemo(
    () => new Set(selectedStudentIds),
    [selectedStudentIds],
  )

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase()
    if (!q) return students
    return students.filter(
      (s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q),
    )
  }, [students, studentQuery])

  function toggleStudent(studentId: string) {
    onChange(
      selectedStudentIdSet.has(studentId)
        ? selectedStudentIds.filter((id) => id !== studentId)
        : [...selectedStudentIds, studentId],
    )
  }

  return (
    <Card className="space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground">
            Assign Students ({selectedStudentIds.length} selected)
          </h2>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onChange(students.map((s) => s.id))}
            className="text-primary hover:underline"
          >
            Select All
          </button>
          {selectedStudentIds.length > 0 ? (
            <button
              type="button"
              onClick={() => onChange([])}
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
          const selected = selectedStudentIdSet.has(student.id)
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
  )
}
