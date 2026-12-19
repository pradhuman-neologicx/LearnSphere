import { notFound } from 'next/navigation'
import { AdminUserDetail } from '@/features/admin/components/admin-user-detail'
import { getAdminOverviewData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminUserViewPage({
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

  const institution = user.institutionId
    ? institutions.find((org) => org.id === user.institutionId)
    : undefined

  return (
    <AdminUserDetail
      initialUser={user}
      courses={courses}
      institution={institution}
      isSuperAdmin={adminCtx.isSuperAdmin}
    />
  )
}
