import { AdminAssessmentsClient } from '@/features/admin/components/admin-assessments-client'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default function AdminAssessmentsPage() {
  const adminCtx = getCurrentAdminContext()
  const { assessments, assessmentHistory, courses } = getAdminOperationsData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  return (
    <AdminAssessmentsClient
      initialAssessments={assessments}
      history={assessmentHistory}
      courses={courses}
    />
  )
}
