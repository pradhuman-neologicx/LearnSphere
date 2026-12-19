import { notFound } from 'next/navigation'
import { AdminCourseForm } from '@/features/admin/components/admin-course-form'
import {
  getAdminOperationsData,
  getCourseMastersBundle,
  getCurrentAdminContext,
} from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminCourseEditPage({
  params,
}: {
  params: Promise<{ courseId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId
  const { courseId } = await params
  const { courses, institutions, instructors } = getAdminOperationsData(scopeInstId)
  const course = courses.find((c) => c.id === courseId)
  if (!course) notFound()

  const baseMasters = getCourseMastersBundle(true)
  const allowedInstructorNames = new Set(
    instructors.map((i) => i.name.trim().toLowerCase()),
  )
  const masters = scopeInstId
    ? {
        ...baseMasters,
        instructors: baseMasters.instructors.filter((i) =>
          allowedInstructorNames.has(i.name.trim().toLowerCase()),
        ),
      }
    : baseMasters

  return (
    <AdminCourseForm
      course={course}
      masters={masters}
      institutions={institutions}
      lockedInstitutionId={scopeInstId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
