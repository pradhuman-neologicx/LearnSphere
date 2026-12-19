import { AdminAssessmentForm } from '@/features/admin/components/admin-assessment-form'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminNewAssessmentPage() {
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId
  const { courses, institutions, students } = getAdminOperationsData(scopeInstId)
  return (
    <AdminAssessmentForm
      courses={courses}
      institutions={institutions}
      students={students}
      lockedInstitutionId={scopeInstId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
