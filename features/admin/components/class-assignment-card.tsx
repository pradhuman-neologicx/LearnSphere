'use client'

import { Building2, GraduationCap } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import type { AdminUserRow, Course, Institution } from '@/lib/api/types'

export function ClassAssignmentCard({
  institutions,
  instructors,
  courses,
  institutionId,
  instructorName,
  courseId,
  isEditing,
  lockedInstitutionId,
  lockedInstitutionName,
  onInstitutionChange,
  onInstructorChange,
  onCourseChange,
}: {
  institutions: Institution[]
  instructors: AdminUserRow[]
  courses: Course[]
  institutionId: string
  instructorName: string
  courseId: string
  isEditing: boolean
  lockedInstitutionId?: string
  lockedInstitutionName?: string
  onInstitutionChange: (orgId: string) => void
  onInstructorChange: (name: string) => void
  onCourseChange: (courseId: string) => void
}) {
  return (
    <Card className="space-y-5 p-6">
      <h2 className="text-base font-bold text-foreground">
        Institution, Instructor &amp; Course
      </h2>

      <div className="grid gap-4 md:grid-cols-3">
        {lockedInstitutionId ? (
          <LockedInstitutionField
            institutionName={lockedInstitutionName ?? 'Assigned Institution'}
            label="Institution *"
          />
        ) : (
          <div>
            <label
              htmlFor="cls-inst"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
            >
              <Building2 className="size-3.5 text-primary" /> Institution *
            </label>
            <Select
              id="cls-inst"
              value={institutionId}
              onChange={(e) => onInstitutionChange(e.target.value)}
              className="w-full"
            >
              <option value="">All / Independent</option>
              {institutions.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.status})
                </option>
              ))}
            </Select>
          </div>
        )}

        <div>
          <label
            htmlFor="cls-instructor"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
          >
            <GraduationCap className="size-3.5 text-primary" /> Instructor *
          </label>
          <Select
            id="cls-instructor"
            value={instructorName}
            onChange={(e) => onInstructorChange(e.target.value)}
            className="w-full"
          >
            {instructors.map((inst) => (
              <option key={inst.id} value={inst.name}>
                {inst.name} ({inst.status})
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="cls-course" className="mb-1.5 block text-xs font-semibold">
            Course *
          </label>
          <Select
            id="cls-course"
            value={courseId}
            onChange={(e) => onCourseChange(e.target.value)}
            disabled={isEditing}
            className="w-full"
          >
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
