import { AdminClassesClient } from '@/features/admin/components/admin-classes-client'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminClassesPage() {
  const adminCtx = getCurrentAdminContext()
  const { classes, courses, institutions, instructors } = getAdminOperationsData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  return (
    <AdminClassesClient
      initialClasses={classes}
      courses={courses}
      institutions={institutions}
      instructors={instructors}
      isSuperAdmin={adminCtx.isSuperAdmin}
      scopedInstitutionName={adminCtx.institutionName}
    />
  )
}
