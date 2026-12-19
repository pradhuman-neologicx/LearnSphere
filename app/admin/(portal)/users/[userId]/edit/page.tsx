import { notFound } from 'next/navigation'
import { AdminUserForm } from '@/features/admin/components/admin-user-form'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminUserEditPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const { userId } = await params
  const { users, courses, institutions } = getAdminOverviewData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  const user = users.find((u) => u.id === userId)
  if (!user) notFound()

  return (
    <AdminUserForm
      user={user}
      courses={courses}
      institutions={institutions}
      isSuperAdmin={adminCtx.isSuperAdmin}
      lockedInstitutionId={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId}
      lockedInstitutionName={adminCtx.isSuperAdmin ? undefined : adminCtx.institutionName}
    />
  )
}
