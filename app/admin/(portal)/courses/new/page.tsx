import { AdminCourseForm } from '@/features/admin/components/admin-course-form'
import {
  getAdminOperationsData,
  getCourseMastersBundle,
  getCurrentAdminContext,
} from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminNewCoursePage() {
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId
  const { institutions, instructors } = getAdminOperationsData(scopeInstId)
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
      masters={masters}
      institutions={institutions}
      lockedInstitutionId={scopeInstId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
