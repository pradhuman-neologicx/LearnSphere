import { notFound } from 'next/navigation'
import { AdminAssignmentDetail } from '@/features/admin/components/admin-assignment-detail'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminAssignmentViewPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const { assignmentId } = await params
  const { assignments } = getAdminOperationsData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  const assignment = assignments.find((a) => a.id === assignmentId)
  if (!assignment) notFound()

  return <AdminAssignmentDetail initialAssignment={assignment} />
}
