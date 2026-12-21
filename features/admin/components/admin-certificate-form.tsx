'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FormActionsBar } from '@/components/shared/form-actions-bar'
import { FormPageHeader } from '@/components/shared/form-page-header'
import { Card } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Select } from '@/components/ui/select'
import { CertificatePreviewCard } from '@/features/admin/components/certificate-preview-card'
import { InstitutionCourseFields } from '@/features/admin/components/institution-course-fields'
import { adminService } from '@/lib/api/services'
import type {
  Certificate,
  Course,
  Institution,
  InstructorStudentRow,
} from '@/lib/api/types'
import { formatReadableDate, toIsoDateString } from '@/lib/date-utils'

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
      const res = certificate
        ? await adminService.updateCertificate(certificate.id, payload)
        : await adminService.issueCertificate(payload)
      router.push(`/admin/certificates/${res.data.id}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save certificate.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <FormPageHeader
        backHref={backHref}
        backLabel={certificate ? 'Back to Certificate Details' : 'Back to Certificates'}
        eyebrow={certificate ? 'Update Credential' : 'Issue Credential'}
        title={
          certificate
            ? `Edit ${certificate.certificateNumber}`
            : 'Issue Verified Certificate'
        }
        description="Select the student, course, standing/grade, and issue date with live preview."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
          <Card className="space-y-4 p-6">
            <h2 className="text-base font-bold text-foreground">Certificate Details</h2>

            <InstitutionCourseFields
              idPrefix="cert"
              institutions={institutions}
              courses={filteredCourses}
              institutionId={institutionFilter}
              courseId={courseId}
              onInstitutionChange={handleInstitutionChange}
              onCourseChange={setCourseId}
              lockedInstitutionId={lockedInstitutionId}
              lockedInstitutionName={lockedInstitutionName}
            />

            <div>
              <label htmlFor="cert-student" className="mb-1.5 block text-xs font-semibold">Student *</label>
              <Select
                id="cert-student"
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
                <label htmlFor="cert-grade" className="mb-1.5 block text-xs font-semibold">
                  Grade / Standing
                </label>
                <Select
                  id="cert-grade"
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
                <label htmlFor="cert-date" className="mb-1.5 block text-xs font-semibold">Issued Date</label>
                <DatePicker id="cert-date" value={issuedDateIso} onChange={setIssuedDateIso} />
              </div>
            </div>
          </Card>

          {error ? (
            <p className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-3 text-xs font-medium text-destructive-text">
              {error}
            </p>
          ) : null}

          <FormActionsBar
            cancelHref={backHref}
            saving={saving}
            submitLabel={certificate ? 'Save Changes' : 'Issue Certificate'}
            bordered={false}
          />
        </form>

        <div className="lg:col-span-5">
          <CertificatePreviewCard
            certificateNumber={certificate?.certificateNumber}
            studentName={studentName}
            selectedCourse={selectedCourse}
            readableDate={readableDate}
            gradeLabel={gradeLabel}
          />
        </div>
      </div>
    </div>
  )
}
