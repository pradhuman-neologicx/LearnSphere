'use client'

import { BookOpen, GraduationCap, Users } from 'lucide-react'
import { SelectableOptionCard } from '@/components/shared/selectable-option-card'
import { Card } from '@/components/ui/card'
import type { AdminUserRow, Course } from '@/lib/api/types'

export function InstitutionMappingsEditor({
  courses,
  users,
  currentInstitutionId,
  selectedCourseIds,
  selectedUserIds,
  selectedCourseIdSet,
  selectedUserIdSet,
  onToggleCourseId,
  onToggleUserId,
}: {
  courses: Course[]
  users: AdminUserRow[]
  currentInstitutionId?: string
  selectedCourseIds: string[]
  selectedUserIds: string[]
  selectedCourseIdSet: Set<string>
  selectedUserIdSet: Set<string>
  onToggleCourseId: (courseId: string) => void
  onToggleUserId: (userId: string) => void
}) {
  return (
    <>
      <Card className="space-y-4 p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <BookOpen className="size-4 text-primary" /> Mapped Courses (
              {selectedCourseIds.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Assign courses offered under this institution.
            </p>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const otherOrg =
              course.institutionId &&
              course.institutionId !== currentInstitutionId &&
              course.institutionName
            return (
              <SelectableOptionCard
                key={course.id}
                title={course.title}
                subtitle={`${course.instructor}${otherOrg ? ` · Currently ${course.institutionName}` : ''}`}
                selected={selectedCourseIdSet.has(course.id)}
                onToggle={() => onToggleCourseId(course.id)}
              />
            )
          })}
        </div>
      </Card>

      <Card className="space-y-5 p-6">
        <div>
          <h2 className="text-base font-bold text-foreground">
            Mapped Instructors &amp; Students ({selectedUserIds.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Select faculty and learners belonging to this partner campus.
          </p>
        </div>

        {(['instructor', 'student'] as const).map((groupRole) => {
          const group = users.filter((u) => u.role === groupRole)
          return (
            <div key={groupRole} className="space-y-2.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                {groupRole === 'instructor' ? (
                  <GraduationCap className="size-4 text-primary" />
                ) : (
                  <Users className="size-4 text-primary" />
                )}
                {groupRole === 'instructor' ? 'Instructors' : 'Students'} (
                {group.filter((u) => selectedUserIdSet.has(u.id)).length} selected)
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((user) => (
                  <SelectableOptionCard
                    key={user.id}
                    title={user.name}
                    subtitle={`${user.status} · ${user.courseIds.length} courses`}
                    selected={selectedUserIdSet.has(user.id)}
                    onToggle={() => onToggleUserId(user.id)}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </Card>
    </>
  )
}
