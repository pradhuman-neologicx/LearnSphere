import { notFound } from 'next/navigation'
import { AdminClassDetail } from '@/features/admin/components/admin-class-detail'
import { getAdminOperationsData, getCurrentAdminContext } from '@/lib/mock/store'

export const dynamic = 'force-dynamic'

export default async function AdminClassViewPage({
  params,
}: {
  params: Promise<{ classId: string }>
}) {
  const adminCtx = getCurrentAdminContext()
  const { classId } = await params
  const { classes } = getAdminOperationsData(
    adminCtx.isSuperAdmin ? undefined : adminCtx.institutionId,
  )
  const onlineClass = classes.find((c) => c.id === classId)
  if (!onlineClass) notFound()

  return (
    <AdminClassDetail
      initialClass={onlineClass}
      isSuperAdmin={adminCtx.isSuperAdmin}
    />
  )
}
