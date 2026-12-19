import { notFound } from 'next/navigation'
import { AdminAssessmentDetail } from '@/features/admin/components/admin-assessment-detail'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminAssessmentViewPage({
  params,
}: {
  params: Promise<{ assessmentId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const { assessmentId } = await params
  const { assessments, assessmentHistory } = getAdminOperationsData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  const assessment = assessments.find((a) => a.id === assessmentId)
  if (!assessment) notFound()

  const attempts = assessmentHistory.filter((h) => h.assessmentId === assessment.id)
  return <AdminAssessmentDetail assessment={assessment} attempts={attempts} />
}
