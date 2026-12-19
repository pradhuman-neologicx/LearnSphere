import { notFound } from 'next/navigation'
import { AdminClassForm } from '@/features/admin/components/admin-class-form'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminClassEditPage({
  params,
}: {
  params: Promise<{ classId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const scopeInstId = adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId
  const { classId } = await params
  const { classes, courses, institutions, instructors } =
    getAdminOperationsData(scopeInstId)
  const onlineClass = classes.find((c) => c.id === classId)
  if (!onlineClass) notFound()

  return (
    <AdminClassForm
      onlineClass={onlineClass}
      courses={courses}
      institutions={institutions}
      instructors={instructors}
      lockedInstitutionId={scopeInstId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
