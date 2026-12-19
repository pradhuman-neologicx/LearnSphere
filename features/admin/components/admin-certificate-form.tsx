'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Award } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import {
  DatePicker,
  formatReadableDate,
  toIsoDateString,
} from '@/components/ui/date-picker'
import { Select } from '@/components/ui/select'
import { LockedInstitutionField } from '@/features/admin/components/locked-institution-field'
import { adminService } from '@/lib/api/services'
import type {
  Certificate,
  Course,
  Institution,
  InstructorStudentRow,
} from '@/lib/api/types'

const GRADE_OPTIONS = [
  'Distinction (95%)',
  'Distinction · 96%',
  'Merit (85%)',
  'Pass with Honors (80%)',
  'Completed',
]

function parseIssuedDateToIso(issuedDate?: string): string {
  if (!issuedDate) return toIsoDateString(new Date())
  const parsed = new Date(issuedDate)
  if (Number.isNaN(parsed.getTime())) return toIsoDateString(new Date())
  return toIsoDateString(parsed)
}

export function AdminCertificateForm({
  certificate,
  courses,
  institutions,
  students,
  lockedInstitutionId,
  lockedInstitutionName,
}: {
  certificate?: Certificate
  courses: Course[]
  institutions: Institution[]
  students: InstructorStudentRow[]
  lockedInstitutionId?: string
  lockedInstitutionName?: string
}) {
  const router = useRouter()
  const initialCourse = certificate
    ? courses.find((c) => c.id === certificate.courseId)
    : courses[0]

  const [institutionFilter, setInstitutionFilter] = useState(
    lockedInstitutionId ?? initialCourse?.institutionId ?? '',
  )
  const [courseId, setCourseId] = useState(
    certificate?.courseId ?? courses[0]?.id ?? '',
  )
  const [studentName, setStudentName] = useState(
    certificate?.studentName ?? students[0]?.name ?? '',
  )
  const [gradeLabel, setGradeLabel] = useState(
    certificate?.gradeLabel ?? GRADE_OPTIONS[0],
  )
  const [issuedDateIso, setIssuedDateIso] = useState(() =>
    parseIssuedDateToIso(certificate?.issuedDate),
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const backHref = certificate
    ? `/admin/certificates/${certificate.id}`
    : '/admin/certificates'

  const filteredCourses = useMemo(() => {
    if (!institutionFilter) return courses
    const scoped = courses.filter((c) => c.institutionId === institutionFilter)
    return scoped.length > 0 ? scoped : courses
  }, [institutionFilter, courses])

  const selectedCourse = courses.find((c) => c.id === courseId)
  const readableDate = formatReadableDate(issuedDateIso)

  const gradeOptions = useMemo(() => {
    if (certificate?.gradeLabel && !GRADE_OPTIONS.includes(certificate.gradeLabel)) {
      return [certificate.gradeLabel, ...GRADE_OPTIONS]
    }
    return GRADE_OPTIONS
  }, [certificate])

  function handleInstitutionChange(nextOrgId: string) {
    setInstitutionFilter(nextOrgId)
    const nextCourse = nextOrgId
      ? courses.find((c) => c.institutionId === nextOrgId)
      : courses[0]
    if (nextCourse) setCourseId(nextCourse.id)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    if (!courseId || !studentName.trim()) {
      setError('Please select a student and course.')
      return
    }
    setSaving(true)
    try {
      const payload = {
        courseId,
        studentName: studentName.trim(),
        gradeLabel,
        issuedDate: readableDate,
      }
      if (certificate) {
        const res = await adminService.updateCertificate(certificate.id, payload)
        router.push(`/admin/certificates/${res.data.id}`)
        router.refresh()
      } else {
        const res = await adminService.issueCertificate(payload)
        router.push(`/admin/certificates/${res.data.id}`)
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save certificate.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          {certificate ? 'Back to Certificate Details' : 'Back to Certificates'}
        </Link>
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-primary">
          {certificate ? 'Update Credential' : 'Issue Credential'}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {certificate
            ? `Edit ${certificate.certificateNumber}`
            : 'Issue Verified Certificate'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Select the student, course, standing/grade, and issue date with live preview.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
          <Card className="space-y-4 p-6">
            <h2 className="text-base font-bold text-foreground">Certificate Details</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {lockedInstitutionId ? (
                <LockedInstitutionField
                  institutionName={lockedInstitutionName ?? 'Assigned Institution'}
                  label="Institution"
                />
              ) : (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    Filter by Institution
                  </label>
                  <Select
                    value={institutionFilter}
                    onChange={(e) => handleInstitutionChange(e.target.value)}
                    className="w-full"
                  >
                    <option value="">All Institutions</option>
                    {institutions.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Course *</label>
                <Select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full"
                >
                  {filteredCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">Student *</label>
              <Select
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.email})
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Grade / Standing
                </label>
                <Select
                  value={gradeLabel}
                  onChange={(e) => setGradeLabel(e.target.value)}
                  className="w-full"
                >
                  {gradeOptions.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Issued Date</label>
                <DatePicker value={issuedDateIso} onChange={setIssuedDateIso} />
              </div>
            </div>
          </Card>

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link
              href={backHref}
              className="inline-flex h-10 items-center rounded-full border border-border bg-card px-6 text-xs font-semibold text-foreground hover:bg-muted"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center rounded-full bg-primary px-7 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-60"
            >
              {saving
                ? 'Saving…'
                : certificate
                  ? 'Save Changes'
                  : 'Issue Certificate'}
            </button>
          </div>
        </form>

        {/* Live Certificate Preview */}
        <div className="lg:col-span-5">
          <Card className="overflow-hidden border-primary/25">
            <div className="bg-gradient-to-br from-foreground to-slate-900 p-6 text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
                  <Award className="size-3.5" /> Live Preview
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px]">
                  {certificate?.certificateNumber ?? 'AUTO-GENERATED'}
                </span>
              </div>
              <p className="mt-6 text-xs text-slate-300">Awarded to</p>
              <h3 className="text-2xl font-bold">{studentName || 'Student Name'}</h3>
              <p className="mt-3 text-xs text-slate-300">For completing</p>
              <p className="text-lg font-semibold">
                {selectedCourse?.title ?? 'Select a course'}
              </p>
            </div>
            <div className="space-y-1.5 p-5 text-xs text-muted-foreground">
              <p>
                Instructor:{' '}
                <strong className="text-foreground">
                  {selectedCourse?.instructor ?? '—'}
                </strong>
              </p>
              <p className="flex flex-wrap items-center gap-1.5">
                Issued {readableDate} <Badge variant="success">{gradeLabel}</Badge>
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
