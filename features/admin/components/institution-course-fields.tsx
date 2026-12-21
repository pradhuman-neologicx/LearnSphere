'use client'

import { Building2 } from 'lucide-react'
import { Select } from '@/components/ui/select'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import type { Course, Institution } from '@/lib/api/types'

export function InstitutionCourseFields({
  institutions,
  courses,
  institutionId,
  courseId,
  onInstitutionChange,
  onCourseChange,
  lockedInstitutionId,
  lockedInstitutionName,
  institutionLabel = 'Filter by Institution',
  allOptionLabel = 'All Institutions',
  showCourseInstructor = false,
  idPrefix,
}: {
  institutions: Institution[]
  courses: Course[]
  institutionId: string
  courseId: string
  onInstitutionChange: (nextOrgId: string) => void
  onCourseChange: (nextCourseId: string) => void
  lockedInstitutionId?: string
  lockedInstitutionName?: string
  institutionLabel?: string
  allOptionLabel?: string
  showCourseInstructor?: boolean
  idPrefix: string
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {lockedInstitutionId ? (
        <LockedInstitutionField
          institutionName={lockedInstitutionName ?? 'Assigned Institution'}
          label="Institution"
        />
      ) : (
        <div>
          <label
            htmlFor={`${idPrefix}-inst`}
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
          >
            <Building2 className="size-3.5 text-primary" /> {institutionLabel}
          </label>
          <Select
            id={`${idPrefix}-inst`}
            value={institutionId}
            onChange={(e) => onInstitutionChange(e.target.value)}
            className="w-full"
          >
            <option value="">{allOptionLabel}</option>
            {institutions.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </Select>
        </div>
      )}
      <div>
        <label htmlFor={`${idPrefix}-course`} className="mb-1.5 block text-xs font-semibold">
          Course *
        </label>
        <Select
          id={`${idPrefix}-course`}
          value={courseId}
          onChange={(e) => onCourseChange(e.target.value)}
          className="w-full"
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {showCourseInstructor ? `${c.title} (${c.instructor})` : c.title}
            </option>
          ))}
        </Select>
      </div>
    </div>
  )
}
