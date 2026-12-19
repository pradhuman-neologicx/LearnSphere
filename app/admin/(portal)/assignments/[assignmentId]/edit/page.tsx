import { notFound } from 'next/navigation'
import { AdminAssignmentForm } from '@/features/admin/components/admin-assignment-form'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminAssignmentEditPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId
  const { assignmentId } = await params
  const { assignments, courses, institutions, students } =
    getAdminOperationsData(scopeInstId)
  const assignment = assignments.find((a) => a.id === assignmentId)
  if (!assignment) notFound()

  return (
    <AdminAssignmentForm
      assignment={assignment}
      courses={courses}
      institutions={institutions}
      students={students}
      lockedInstitutionId={scopeInstId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
