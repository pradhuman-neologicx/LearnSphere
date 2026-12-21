'use client'

import { SelectableOptionCard } from '@/components/shared/selectable-option-card'
import { Card } from '@/components/ui/card'
import type { Course } from '@/lib/api/types'

export function UserCoursePickerCard({
  role,
  courses,
  selectedCourseIds,
  selectedCourseIdSet,
  onToggleCourse,
  onClearAll,
}: {
  role: 'student' | 'instructor' | 'admin'
  courses: Course[]
  selectedCourseIds: string[]
  selectedCourseIdSet: Set<string>
  onToggleCourse: (courseId: string) => void
  onClearAll: () => void
}) {
  if (role === 'admin') {
    return (
      <Card className="space-y-2 p-6">
        <h2 className="text-base font-bold text-foreground">Institution Admin Permissions</h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          This account logs in at{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            /admin/login
          </code>{' '}
          with the role label <strong className="text-foreground">Admin</strong> (demo
          password:{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            learnsphere-admin
          </code>
          ). They can manage users, courses, online classes, assignments, assessments, and
          certificates strictly inside their selected institution — with no access to
          Institutions, Configuration, or Settings &amp; API.
        </p>
      </Card>
    )
  }

  return (
    <Card className="space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground">
            {role === 'instructor'
              ? 'Assign Courses (Single or Multiple)'
              : 'Enrol in Courses (Single or Multiple)'}
          </h2>
          <p className="text-xs text-muted-foreground">{selectedCourseIds.length} selected</p>
        </div>
        {selectedCourseIds.length > 0 ? (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            Clear All
          </button>
        ) : null}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <SelectableOptionCard
            key={course.id}
            title={course.title}
            subtitle={`${course.category} · ${course.level}`}
            selected={selectedCourseIdSet.has(course.id)}
            onToggle={() => onToggleCourse(course.id)}
          />
        ))}
      </div>
    </Card>
  )
}
