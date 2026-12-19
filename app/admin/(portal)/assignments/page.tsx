import { AdminAssignmentsClient } from '@/features/admin/components/admin-assignments-client'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminAssignmentsPage() {
  const adminCtx = getCurrentAdminContext()
  const { assignments, courses } = getAdminOperationsData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  return (
    <AdminAssignmentsClient
      initialAssignments={assignments}
      courses={courses}
    />
  )
}
