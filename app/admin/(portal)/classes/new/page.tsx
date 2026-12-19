import { AdminClassForm } from '@/features/admin/components/admin-class-form'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminNewClassPage() {
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId
  const { courses, institutions, instructors } = getAdminOperationsData(scopeInstId)
  return (
    <AdminClassForm
      courses={courses}
      institutions={institutions}
      instructors={instructors}
      lockedInstitutionId={scopeInstId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
