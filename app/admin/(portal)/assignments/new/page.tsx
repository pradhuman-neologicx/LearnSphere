import { AdminAssignmentForm } from '@/features/admin/components/admin-assignment-form'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminNewAssignmentPage() {
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId
  const { courses, institutions, students } = getAdminOperationsData(scopeInstId)
  return (
    <AdminAssignmentForm
      courses={courses}
      institutions={institutions}
      students={students}
      lockedInstitutionId={scopeInstId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
