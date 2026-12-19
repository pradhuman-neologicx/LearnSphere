import { notFound } from 'next/navigation'
import { AdminAssessmentForm } from '@/features/admin/components/admin-assessment-form'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminAssessmentEditPage({
  params,
}: {
  params: Promise<{ assessmentId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId
  const { assessmentId } = await params
  const { assessments, courses, institutions, students } =
    getAdminOperationsData(scopeInstId)
  const assessment = assessments.find((a) => a.id === assessmentId)
  if (!assessment) notFound()

  return (
    <AdminAssessmentForm
      assessment={assessment}
      courses={courses}
      institutions={institutions}
      students={students}
      lockedInstitutionId={scopeInstId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
